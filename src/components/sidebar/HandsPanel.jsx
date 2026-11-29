import React, { useState, useEffect, useRef } from 'react';
import { getTileImageUrl } from '../../utils/assets.js';

export function HandsPanel({
  G,
  myPlayer,
  playerID,
  currentPhase = 'campaign',
  selectedTileId,
  onSelectTile,
  onDropTileToReceiver = null,
  disabled = false,
  getPlayerLabel,
  isSolo = false,
  botIds = []
}) {
  const [dragTile, setDragTile] = useState(null);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickUntilRef = useRef(0);
  const latestRef = useRef({ selectedTileId, onSelectTile, onDropTileToReceiver });
  latestRef.current = { selectedTileId, onSelectTile, onDropTileToReceiver };

  useEffect(() => {
    const handlePointerMove = (e) => {
      const cur = dragRef.current;
      if (!cur) return;
      const dist = Math.hypot(e.clientX - cur.startX, e.clientY - cur.startY);
      if (!cur.isDragging && dist < 6) return;
      if (!cur.isDragging) {
        cur.isDragging = true;
        const { selectedTileId: sel, onSelectTile: pick } = latestRef.current;
        if (sel !== cur.tileId && pick) pick(cur.tileId);
      }
      cur.x = e.clientX;
      cur.y = e.clientY;
      setDragTile({ ...cur });
    };

    const handlePointerUp = (e) => {
      const cur = dragRef.current;
      if (!cur) return;
      dragRef.current = null;
      if (cur.isDragging) {
        suppressClickUntilRef.current = performance.now() + 250;
        const root = panelRef.current?.getRootNode?.() || document;
        const hits = typeof root.elementsFromPoint === 'function'
          ? root.elementsFromPoint(e.clientX, e.clientY)
          : [];
        const { onDropTileToReceiver: drop } = latestRef.current;
        for (const el of hits) {
          const dropEl = el.closest?.('[data-drop-receiver]');
          const recId = dropEl?.getAttribute('data-drop-receiver');
          if (recId && drop) {
            drop(cur.tileId, recId);
            break;
          }
        }
      }
      setDragTile(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  const startTileDrag = (e, tileId) => {
    if (disabled || !tileId || tileId === 'HIDDEN' || (e.button !== undefined && e.button !== 0)) return;
    dragRef.current = { tileId, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY, isDragging: false };
  };
  const hand = (myPlayer && myPlayer.hand) || [];
  const botSet = new Set(botIds.map(String));

  if (currentPhase === 'bureaucracy') {
    const turnOrder = Array.isArray(G?.bureaucracyTurnOrder) && G.bureaucracyTurnOrder.length > 0
      ? G.bureaucracyTurnOrder.map(String)
      : Object.keys(G?.players || {}).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    const turnIndex = G?.bureaucracyTurnIndex ?? 0;
    const fundingTiles = (myPlayer?.bank || []).filter((item) => item.faceDown && item.tileId && item.tileId !== 'HIDDEN');

    return (
      <div className="player-hand-sidebar-card">
        <div className="hand-card-header">
          <h3>Your Available Funding</h3>
        </div>

        <div className="hand-tiles-grid">
          {fundingTiles.length > 0 ? (
            fundingTiles.map((item, idx) => (
              <div
                key={`${item.tileId}-${idx}`}
                className="sidebar-hand-tile"
                style={{ cursor: 'default' }}
                title={item.tileId === '___' ? 'Blank Tile' : `Tile ${item.tileId}`}
              >
                <img
                  src={getTileImageUrl(item.tileId)}
                  alt={item.tileId === '___' ? '' : `Tile ${item.tileId}`}
                  draggable={false}
                  className="hand-tile-img"
                />
              </div>
            ))
          ) : (
            <p className="status-muted" style={{ gridColumn: '1 / -1', whiteSpace: 'nowrap', margin: 0 }}>No funding tiles.</p>
          )}
        </div>

        <div style={{ marginTop: '12px' }}>
          <div className="hand-card-header" style={{ marginBottom: '8px' }}>
            <h3>Bureaucracy Funding</h3>
          </div>
          <div className="opponent-rows-container">
          {turnOrder.map((pId, idx) => {
            const p = G?.players?.[pId] || {};
            const isMe = String(pId) === String(playerID);
            const isBot = !isMe && (isSolo || botSet.has(String(pId)));
            const label = getPlayerLabel ? getPlayerLabel(pId) : `Player ${parseInt(pId, 10) + 1}`;
            const initialFunding = p.bureaucracyInitialFunding ?? p.funding ?? 0;
            const remainingFunding = p.funding ?? 0;
            const isDone = idx < turnIndex;
            const isActing = idx === turnIndex;

            return (
              <div
                key={pId}
                className="opponent-hand-row"
                style={{
                  opacity: isDone ? 0.72 : 1,
                  borderColor: isActing ? 'rgba(245, 158, 11, 0.55)' : undefined
                }}
                title={remainingFunding !== initialFunding ? `Started with K${initialFunding} (K${remainingFunding} left)` : `Funding: K${initialFunding}`}
              >
                <span className="opponent-hand-label">
                  {label}
                  {isMe && <span style={{ color: 'var(--accent-gold)', fontSize: '10px', fontWeight: 700 }}>(You)</span>}
                  {isBot && <span className="ai-bot-badge">AI</span>}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                  <span style={{ color: 'var(--accent-gold)', fontWeight: 800, fontSize: '12px' }}>
                    K{initialFunding}
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      padding: '2px 6px',
                      borderRadius: '999px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.3px',
                      background: isDone
                        ? 'rgba(34, 197, 94, 0.16)'
                        : isActing
                        ? 'rgba(245, 158, 11, 0.18)'
                        : 'rgba(148, 163, 184, 0.12)',
                      color: isDone ? '#4ade80' : isActing ? '#fbbf24' : 'var(--text-muted)',
                      border: `1px solid ${isDone ? 'rgba(34, 197, 94, 0.4)' : isActing ? 'rgba(245, 158, 11, 0.45)' : 'rgba(148, 163, 184, 0.2)'}`
                    }}
                  >
                    {isDone ? '✓ Done' : isActing ? 'Acting' : 'Waiting'}
                  </span>
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    );
  }

  const opponentIds = Object.keys(G?.players || {})
    .filter((pId) => String(pId) !== String(playerID))
    .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

  return (
    <div ref={panelRef} className="player-hand-sidebar-card">
      <div className="hand-card-header">
        <h3>Your Hand</h3>
      </div>

      <div className="hand-tiles-grid">
        {hand.length > 0 ? (
          hand.map((tileId, idx) => {
            const isSelected = selectedTileId === tileId;
            const isBeingDragged = dragTile?.tileId === tileId;
            return (
              <div
                key={`${tileId}-${idx}`}
                className={`sidebar-hand-tile ${isSelected ? 'tile-selected' : ''} ${disabled ? 'tile-disabled' : ''}`}
                style={{ opacity: isBeingDragged ? 0.35 : undefined, touchAction: disabled ? undefined : 'none' }}
                onPointerDown={(e) => startTileDrag(e, tileId)}
                onClick={() => {
                  if (performance.now() < suppressClickUntilRef.current) return;
                  if (!disabled && onSelectTile) {
                    onSelectTile(tileId);
                  }
                }}
                title={tileId === '___' ? 'Click or drag to play Blank Tile' : tileId === 'HIDDEN' ? 'Opponent Tile' : `Click or drag to play Tile ${tileId}`}
              >
                <img
                  src={getTileImageUrl(tileId === 'HIDDEN' ? null : tileId)}
                  alt={tileId === '___' ? '' : tileId === 'HIDDEN' ? 'Opponent Tile' : `Tile ${tileId}`}
                  draggable={false}
                  className="hand-tile-img"
                />
              </div>
            );
          })
        ) : (
          <p className="status-muted" style={{ gridColumn: '1 / -1', whiteSpace: 'nowrap', margin: 0 }}>No tiles in hand.</p>
        )}
      </div>

      {opponentIds.length > 0 && (
        <div style={{ marginTop: '12px' }}>
          <div className="hand-card-header" style={{ marginBottom: '8px' }}>
            <h3>{isSolo ? 'AI Opponents' : 'Opponents'}</h3>
          </div>
          <div className="opponent-rows-container">
            {opponentIds.map((opId) => {
              const opHand = G.players[opId]?.hand || [];
              const count = opHand.length;
              const label = getPlayerLabel ? getPlayerLabel(opId) : `Player ${parseInt(opId, 10) + 1}`;
              const isBot = isSolo || botSet.has(String(opId));

              return (
                <div key={opId} className="opponent-hand-row">
                  <span className="opponent-hand-label">
                    {label}
                    {isBot && <span className="ai-bot-badge">AI</span>}
                  </span>
                  <div className="mini-tiles-flex">
                    {count > 0 ? (
                      Array.from({ length: count }).map((_, idx) => (
                        <div
                          key={idx}
                          className="mini-white-hand-tile"
                          title={`${label}: Tile ${idx + 1}`}
                        >
                          <img src={getTileImageUrl(null)} alt="Face-Down Tile" />
                        </div>
                      ))
                    ) : (
                      <span className="no-tiles-badge">0 tiles</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {dragTile && (
        <img
          src={getTileImageUrl(dragTile.tileId)}
          alt=""
          draggable={false}
          style={{
            position: 'fixed',
            left: dragTile.x,
            top: dragTile.y,
            transform: 'translate(-50%, -50%) scale(1.08)',
            width: '48px',
            height: 'auto',
            aspectRatio: '2.5 / 5',
            objectFit: 'contain',
            pointerEvents: 'none',
            zIndex: 9999,
            filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.65))'
          }}
        />
      )}
    </div>
  );
}
