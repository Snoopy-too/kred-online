import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { parseAndReplayKgn } from './domain/kgnReplay.js';
import { computeHotspots } from './components/hotspots/ComputeHotspots.js';
import { getPerspectiveRotation } from './components/board/perspectiveUtils.js';
import { SvgBoardCanvas } from './components/board/SvgBoardCanvas.jsx';
import { useTurnReplayAnimation } from './hooks/useTurnReplayAnimation.js';
import { getBoardImageUrl, getAssetUrl } from './utils/assets.js';
import './styles/base.css';
import './styles/board-canvas.css';
import './styles/controls-layout.css';
import './styles/controls-components.css';

function entryToneColor(tone) {
  if (tone === 'alert') return '#ef4444';
  if (tone === 'warn') return '#facc15';
  if (tone === 'accept' || tone === 'win') return '#4ade80';
  if (tone === 'phase') return '#ffffff';
  return '#e2d6ca';
}

function AnalysisBoardApp() {
  const [rawInput, setRawInput] = useState('');
  const [replay, setReplay] = useState(() => parseAndReplayKgn(''));
  const [stepIdx, setStepIdx] = useState(0);
  const [animateSeq, setAnimateSeq] = useState(0);
  const [shouldAnimate, setShouldAnimate] = useState(false);
  const [viewPlayerId, setViewPlayerId] = useState('0');
  const [showImport, setShowImport] = useState(true);
  const activeLogItemRef = useRef(null);
  const fileInputRef = useRef(null);

  const steps = replay.steps;
  const maxStep = Math.max(0, steps.length - 1);
  const clampedIdx = Math.min(Math.max(0, stepIdx), maxStep);
  const currentStep = steps[clampedIdx] || steps[0];
  const baseG = currentStep.G;
  const numPlayers = replay.numPlayers;

  const activeHotspots = useMemo(() => computeHotspots(numPlayers), [numPlayers]);
  const activeBoardImage = useMemo(() => getBoardImageUrl(numPlayers), [numPlayers]);
  const perspectiveRotation = getPerspectiveRotation(numPlayers, viewPlayerId);

  const getPlayerLabel = useCallback((id) => {
    const idx = parseInt(id, 10);
    return replay.playerNames[idx] || `Player ${idx + 1}`;
  }, [replay.playerNames]);

  const goToStep = useCallback((nextIdx, allowAnim = true) => {
    const bounded = Math.min(Math.max(0, nextIdx), maxStep);
    setShouldAnimate(Boolean(allowAnim && bounded > clampedIdx));
    if (allowAnim && bounded > clampedIdx) {
      setAnimateSeq((s) => s + 1);
    }
    setStepIdx(bounded);
  }, [clampedIdx, maxStep]);

  // Build transient G with replay animation hooks when stepping forward
  const animatedG = useMemo(() => {
    if (!shouldAnimate || !currentStep.anim) return baseG;
    const anim = currentStep.anim;
    if (anim.kind === 'play') {
      return {
        ...baseG,
        pendingPlay: {
          step: 'receipt',
          moverId: anim.moverId,
          receiverId: anim.receiverId,
          tileIdPlayed: anim.tileIdPlayed,
          movesMade: anim.movesMade,
          backupBoard: anim.backupBoard,
          _animSeq: animateSeq
        }
      };
    }
    if (anim.kind === 'moves' && anim.movesMade?.length > 0) {
      return {
        ...baseG,
        lastBureaucracyReplay: {
          seq: animateSeq,
          playerId: null,
          movesMade: anim.movesMade,
          backupBoard: anim.backupBoard
        }
      };
    }
    return baseG;
  }, [baseG, currentStep.anim, shouldAnimate, animateSeq]);

  const replayAnimation = useTurnReplayAnimation(animatedG, activeHotspots, getPlayerLabel, null);

  // During a Quiet play's tile-flight animation, hide only the newly banked tile until the animation finishes;
  // once it finishes (or when stepping without animation), attach lastBureaucracyReplay for move highlighting
  // without keeping pendingPlay in the drop zone on banked Quiet plays.
  const displayG = useMemo(() => {
    const anim = currentStep.anim;
    const highlightReplay = anim?.movesMade?.length
      ? { movesMade: anim.movesMade, backupBoard: anim.backupBoard }
      : null;
    if (anim?.kind === 'play' && anim.tileBanked) {
      if (replayAnimation.isReplaying) {
        const receiverId = String(anim.receiverId);
        const recPlayer = baseG.players?.[receiverId];
        const playersWithoutNewTile = recPlayer && recPlayer.bank?.length > 0
          ? { ...baseG.players, [receiverId]: { ...recPlayer, bank: recPlayer.bank.slice(0, -1) } }
          : baseG.players;
        return { ...animatedG, players: playersWithoutNewTile };
      }
      return highlightReplay ? { ...baseG, lastBureaucracyReplay: highlightReplay } : baseG;
    }
    if (!shouldAnimate && highlightReplay) {
      return { ...baseG, lastBureaucracyReplay: highlightReplay };
    }
    return animatedG;
  }, [animatedG, baseG, currentStep.anim, replayAnimation.isReplaying, shouldAnimate]);

  const loadKgnText = useCallback((text, autoCollapse = false) => {
    const parsed = parseAndReplayKgn(text);
    setReplay(parsed);
    setShouldAnimate(false);
    setStepIdx(0);
    setViewPlayerId('0');
    if (autoCollapse && parsed.steps.length > 1) setShowImport(false);
  }, []);

  const handleTextChange = (e) => {
    const text = e.target.value;
    setRawInput(text);
    loadKgnText(text, false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setRawInput(content);
      loadKgnText(content, true);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToStep(clampedIdx - 1, false);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToStep(clampedIdx + 1, true);
      } else if (e.key === 'Home') {
        e.preventDefault();
        goToStep(0, false);
      } else if (e.key === 'End') {
        e.preventDefault();
        goToStep(maxStep, false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clampedIdx, maxStep, goToStep]);

  useEffect(() => {
    activeLogItemRef.current?.scrollIntoView({ block: 'nearest' });
  }, [clampedIdx]);

  const navBtnStyle = {
    flex: 1,
    padding: '7px 0',
    fontSize: '14px',
    fontWeight: 700,
    borderRadius: '6px',
    border: '1px solid var(--border-color)',
    background: 'rgba(255,255,255,0.06)',
    color: 'var(--text-main)',
    cursor: 'pointer'
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg-dark)' }}>
      {/* Same 3-group layout as the in-game match-toolbar (sibling above kred-game-root) */}
      <div className="match-toolbar">
        <div className="match-toolbar-group match-toolbar-left">
          <a href="/" className="btn-pill btn-to-lobby" title="To Lobby" style={{ textDecoration: 'none' }}>
            <i className="bi bi-arrow-left" /> <span>Lobby</span>
          </a>
        </div>

        <div className="match-toolbar-group match-toolbar-center">
          <div className="match-toolbar-slot match-toolbar-logo">
            <div className="match-toolbar-brand">
              <img src={getAssetUrl('images/logo.png')} alt="KRED" className="match-toolbar-logo-img" />
            </div>
          </div>
        </div>

        <div className="match-toolbar-group match-toolbar-right">
          <a
            href="https://theflyingdutchmen.games/KRED/manual?standalone=1"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill match-toolbar-btn"
            style={{ textDecoration: 'none' }}
          >
            <i className="bi bi-book" /> <span>Manual</span>
          </a>
        </div>
      </div>

      <div className="kred-game-root" style={{ flex: 1 }}>
      <div className="kred-container" style={{ flex: 1 }}>
        {baseG.winner && (
          <div className="winner-banner">
            🎉 {baseG.winner === 'draw' ? 'MATCH ENDED IN A DRAW!' : `${getPlayerLabel(baseG.winner).toUpperCase()} HAS WON THE GAME!`} 🎉
          </div>
        )}

        <div className="kred-layout">
          <div className="domains-section">
            <div className="board-canvas-card">
              <SvgBoardCanvas
                activeBoardImage={activeBoardImage}
                numPlayers={numPlayers}
                activeHotspots={activeHotspots}
                calibrationMode={false}
                selectedCalibrateKeys={[]}
                G={displayG}
                showSpotLabels={false}
                showTileFaces={true}
                perspectiveRotation={perspectiveRotation}
                playerID={viewPlayerId}
                getPlayerLabel={getPlayerLabel}
                replayAnimation={replayAnimation}
                currentPhase={currentStep.phase === 'bureaucracy' ? 'bureaucracy' : 'campaign'}
              />
            </div>
          </div>

          <div className="action-sidebar" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              overflow: 'hidden'
            }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '7px 12px',
                gap: '8px'
              }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent-gold)', letterSpacing: '0.4px' }}>
                  KGN
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: '3px 8px', fontSize: '11px' }}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Open File
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowImport((v) => !v)}
                    title={showImport ? 'Collapse KGN box' : 'Expand KGN box'}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--accent-gold)',
                      fontSize: '12px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: '2px 4px'
                    }}
                  >
                    {showImport ? '▾ Hide' : '▸ Show'}
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".kgn,.txt"
                  style={{ display: 'none' }}
                  onChange={handleFileChange}
                />
              </div>
              {showImport && (
                <div style={{
                  padding: '0 12px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}>
                  <textarea
                    value={rawInput}
                    onChange={handleTextChange}
                    placeholder="Paste KGN here..."
                    rows={6}
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      resize: 'vertical',
                      fontFamily: 'monospace',
                      fontSize: '12px',
                      padding: '8px',
                      borderRadius: '6px',
                      border: '1px solid var(--border-color)',
                      background: 'rgba(0,0,0,0.35)',
                      color: 'var(--text-main)'
                    }}
                  />
                  {replay.warnings.length > 0 && (
                    <div style={{ fontSize: '11px', color: '#facc15' }}>
                      {replay.warnings.map((w, idx) => <div key={idx}>{w}</div>)}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Navigation Controls */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px' }}>
                <span style={{ color: 'var(--accent-gold)', fontWeight: 700 }}>
                  Step {clampedIdx} / {maxStep}
                </span>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '11px' }}>
                  View:
                  <select
                    value={viewPlayerId}
                    onChange={(e) => setViewPlayerId(e.target.value)}
                    style={{
                      background: 'rgba(0,0,0,0.4)',
                      color: 'var(--text-main)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '4px',
                      padding: '2px 6px',
                      fontSize: '11px'
                    }}
                  >
                    {replay.playerNames.map((name, idx) => (
                      <option key={idx} value={String(idx)}>
                        {String.fromCharCode(65 + idx)}: {name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" style={navBtnStyle} disabled={clampedIdx === 0} onClick={() => goToStep(0, false)} title="First (Home)">⏮</button>
                <button type="button" style={navBtnStyle} disabled={clampedIdx === 0} onClick={() => goToStep(clampedIdx - 1, false)} title="Previous (←)">◀</button>
                <button type="button" style={navBtnStyle} disabled={clampedIdx >= maxStep} onClick={() => goToStep(clampedIdx + 1, true)} title="Next (→)">▶</button>
                <button type="button" style={navBtnStyle} disabled={clampedIdx >= maxStep} onClick={() => goToStep(maxStep, false)} title="Last (End)">⏭</button>
              </div>
            </div>

            {/* Game Log with clickable per-part sub-steps */}
            <div style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              borderRadius: '10px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: '220px',
              maxHeight: '62vh'
            }}>
              <div style={{
                padding: '8px 12px',
                borderBottom: '1px solid var(--border-color)',
                fontSize: '12px',
                fontWeight: 700,
                color: 'var(--accent-gold)',
                letterSpacing: '0.4px'
              }}>
                📜 Game Log
              </div>
              <div style={{
                padding: '6px 8px',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px',
                fontFamily: 'monospace',
                fontSize: '12px'
              }}>
                {replay.logLines.map((lineGroup) => {
                  const hasActive = lineGroup.parts.some((p) => p.stepIndex === clampedIdx);
                  return (
                    <div
                      key={lineGroup.lineIndex}
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '3px 6px',
                        borderRadius: '5px',
                        background: hasActive ? 'rgba(245, 158, 11, 0.10)' : 'transparent',
                        lineHeight: 1.4
                      }}
                    >
                      {lineGroup.prefix && (
                        <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
                          {lineGroup.prefix}
                        </span>
                      )}
                      {lineGroup.parts.map((part) => {
                        const isActive = part.stepIndex === clampedIdx;
                        return (
                          <span
                            key={part.stepIndex}
                            ref={isActive ? activeLogItemRef : null}
                            onClick={() => goToStep(part.stepIndex, part.stepIndex === clampedIdx + 1)}
                            style={{
                              cursor: 'pointer',
                              padding: '1px 5px',
                              borderRadius: '4px',
                              background: isActive ? 'rgba(245, 158, 11, 0.30)' : 'transparent',
                              outline: isActive ? '1px solid rgba(245, 158, 11, 0.7)' : 'none',
                              color: entryToneColor(part.tone),
                              fontWeight: isActive || part.tone !== 'info' ? 700 : 400
                            }}
                          >
                            {part.label}
                          </span>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </div>
  );
}

const rootEl = document.getElementById('analysisRoot');
if (rootEl) {
  createRoot(rootEl).render(<AnalysisBoardApp />);
}
