import React, { useRef, useState, useEffect } from 'react';
import { PIECE_TYPES, INITIAL_PIECE_COUNTS } from '../../domain/types.js';
import { getPerspectiveTransform } from './perspectiveUtils.js';
import { isCommunityPieceAvailable } from '../../domain/moves.js';
import { TurnReplayOverlay } from './TurnReplayOverlay.jsx';
import { CalibrationSpotOverlay } from './CalibrationSpotOverlay.jsx';
import { usePieceDrag } from '../../hooks/usePieceDrag.js';
import { getCommunityAreaDiameterPct, findNearestEmptyCommunitySpot } from '../hotspots/geometryUtils.js';
import { getAssetUrl, getTileImageUrl, getPieceIconUrl, getCredibilityIconUrl } from '../../utils/assets.js';

export function SvgBoardCanvas({
  activeBoardImage,
  numPlayers,
  activeHotspots,
  calibrationMode,
  selectedCalibrateKeys,
  setSelectedCalibrateKeys,
  handleBoardMouseMove,
  handleBoardMouseUp,
  handleBoardMouseDown,
  handleRotateSelectedSpots,
  G,
  showSpotLabels = true,
  showTileFaces = true,
  perspectiveRotation = 0,
  playerID = 0,
  perspectiveOffsets = {},
  selectedReceiverId = '',
  selectedTileId = '',
  onSelectReceiver = null,
  validReceivers = [],
  validDestinations = [],
  selectedPieceLoc = '',
  stagedMoves = [],
  onPieceClick = null,
  onDestinationClick = null,
  transientBoardState = null,
  zoomLevel = 1,
  peekPendingTile = false,
  onTogglePeekTile = null,
  validPromotionSpots = [],
  getPlayerLabel = null,
  replayAnimation = null,
  onRestoreCred = null,
  expertMode = false,
  allowRepeatPiece = false,
  currentPhase = 'campaign'
}) {
  const {
    isReplaying = false,
    overrideBoardState = null,
    animatingPiece = null,
    animatingTile = null
  } = replayAnimation || {};

  const currentBoardState = (isReplaying && overrideBoardState) || transientBoardState || (G && G.boardState) || {};
  const boardRef = useRef(null);
  const boardImgRef = useRef(null);
  const [boardImgLoaded, setBoardImgLoaded] = useState(false);

  useEffect(() => {
    const img = boardImgRef.current;
    setBoardImgLoaded(Boolean(img && img.complete && img.naturalWidth > 0));
  }, [activeBoardImage]);
  const { draggedPiece, startPieceDrag, shouldSuppressClick, clientToBoardPct } = usePieceDrag({
    boardRef,
    perspectiveRotation,
    zoomLevel,
    selectedPieceLoc,
    validDestinations,
    activeHotspots,
    currentBoardState,
    onPieceClick,
    onDestinationClick,
    disabled: calibrationMode || isReplaying
  });

  const counterRotationStyle = perspectiveRotation ? { transform: `rotate(${-perspectiveRotation}deg)` } : {};
  const transformStyle = getPerspectiveTransform(numPlayers, playerID, perspectiveOffsets, 1);

  const getMoveHighlightColor = (moveType) => {
    if (moveType === 'Withdraw' || moveType === 'Remove') return 'red';
    if (moveType === 'Organize' || moveType === 'Influence') return 'blue';
    return 'green';
  };

  const playedPieceIdColors = new Map();
  const playedPieceLocColors = new Map();
  if (!isReplaying && !expertMode) {
    const isPendingMoveHighlight = G?.pendingPlay?.step === 'receipt' || G?.pendingPlay?.step === 'challenge';
    const activeMoves = (isPendingMoveHighlight && G?.pendingPlay?.movesMade?.length ? G.pendingPlay.movesMade : stagedMoves?.length ? stagedMoves : G?.lastBureaucracyReplay?.movesMade) || [];
    const backupBoard = isPendingMoveHighlight ? G?.pendingPlay?.backupBoard : (!stagedMoves?.length ? G?.lastBureaucracyReplay?.backupBoard : null);
    for (const m of activeMoves) {
      const color = getMoveHighlightColor(m?.type);
      if (m?.to && m.to !== 'community') playedPieceLocColors.set(m.to, color);
      if ((m?.type === 'Remove' || m?.type === 'Withdraw') && m?.from && m.from !== 'community') {
        playedPieceLocColors.set(m.from, color);
      }
      if (m?.pieceId) playedPieceIdColors.set(m.pieceId, color);
      if (backupBoard && m?.from && backupBoard[m.from]?.id) {
        playedPieceIdColors.set(backupBoard[m.from].id, color);
      }
    }
  }


  const getShortLabel = (locKey) => {
    if (locKey === 'community_target') return 'COM TARGET';
    if (locKey.startsWith('community_')) return `COM${locKey.replace('community_', '')}`;
    const [p, typePart] = locKey.split('_');
    const pNum = p.match(/^p(\d+)$/i)?.[1] || p;
    const labels = { office: 'OF', rostrum1: 'R1', rostrum2: 'R2', dropTile: 'DR', cred: 'CR' };
    const typeLabel = labels[typePart] || (typePart?.startsWith('seat') ? typePart.replace('seat', 'S') : typePart?.startsWith('bank') ? typePart.replace('bank', 'BA') : typePart);
    return `P${pNum} ${typeLabel}`;
  };

  const renderPiece = (piece, locKey = '') => {
    if (!piece) return null;
    const isPawn = piece.type === PIECE_TYPES.PAWN;
    const isOfficePawn = isPawn && locKey.endsWith('_office');
    const iconSrc = getPieceIconUrl(piece.type, isPawn);

    return (
      <div className="piece-token-board" style={counterRotationStyle} title={`${piece.type}`}>
        <img src={iconSrc} alt={piece.type} draggable={false} className={`piece-img-board ${isPawn ? 'piece-pawn-img' : ''} ${isOfficePawn ? 'piece-pawn-office-img' : ''}`} />
      </div>
    );
  };

  return (
    <div
      ref={boardRef}
      className="board-image-overlay-container"
      style={{
        transform: transformStyle,
        transition: 'transform 0.4s ease-in-out'
      }}
      onMouseMove={(e) => handleBoardMouseMove(e, perspectiveRotation, zoomLevel)}
      onMouseUp={handleBoardMouseUp}
      onMouseLeave={handleBoardMouseUp}
      onClick={(e) => {
        if (calibrationMode && e.target.classList.contains('main-board-graphic')) {
          setSelectedCalibrateKeys([]);
        }
      }}
    >
      <img ref={boardImgRef} src={activeBoardImage} alt={`${numPlayers}-Player Board`} draggable={false} className="main-board-graphic" onLoad={() => setBoardImgLoaded(true)} onError={() => setBoardImgLoaded(true)} />
      {!boardImgLoaded && (
        <div className="kred-board-loading-overlay">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', ...counterRotationStyle }}>
            <div className="kred-spinner" />
            <span>Loading board...</span>
          </div>
        </div>
      )}

      {Object.entries(activeHotspots).map(([locKey, coords]) => {
        const currentTransform =
          coords.transform ||
          (coords.rot !== undefined
            ? `translate(-50%, -50%) rotate(${coords.rot}deg) scale(${coords.scale || 1.0})`
            : `translate(-50%, -50%) rotate(0deg) scale(${coords.scale || 1.0})`);

        if (calibrationMode) {
          return (
            <CalibrationSpotOverlay
              key={locKey}
              locKey={locKey}
              coords={coords}
              currentTransform={currentTransform}
              selectedCalibrateKeys={selectedCalibrateKeys}
              setSelectedCalibrateKeys={setSelectedCalibrateKeys}
              handleBoardMouseDown={handleBoardMouseDown}
              handleRotateSelectedSpots={handleRotateSelectedSpots}
              perspectiveRotation={perspectiveRotation}
              zoomLevel={zoomLevel}
              showSpotLabels={showSpotLabels}
              showTileFaces={showTileFaces}
              counterRotationStyle={counterRotationStyle}
              getShortLabel={getShortLabel}
            />
          );
        }

        if (locKey === 'community_target') return null;

        if (locKey.endsWith('_cred')) {
          const credMatch = locKey.match(/^p(\d+)_cred$/);
          const domainNum = credMatch ? credMatch[1] : locKey.replace('p', '').replace('_cred', '');
          const targetPlayerId = String(parseInt(domainNum, 10) - 1);
          const notchesLost = G?.players?.[targetPlayerId]?.credibilityNotchesLost || 0;
          const credScore = Math.max(0, 3 - notchesLost);
          const isRestorableCred = Boolean(onRestoreCred && targetPlayerId === String(playerID) && notchesLost > 0);

          return (
            <div
              key={locKey}
              className="cred-token-container"
              style={{
                left: coords.left,
                top: coords.top,
                transform: currentTransform,
                zIndex: isRestorableCred ? 26 : 12,
                cursor: isRestorableCred ? 'pointer' : 'default',
                filter: isRestorableCred && !expertMode ? 'drop-shadow(0 0 8px rgba(250, 204, 21, 0.85))' : undefined
              }}
              onClick={isRestorableCred ? onRestoreCred : undefined}
              title={isRestorableCred ? 'Click to restore 1 credibility notch' : `Player ${domainNum} Credibility: ${credScore}/3`}
            >
              <img
                src={getCredibilityIconUrl(credScore)}
                alt={`Player ${domainNum} Credibility: ${credScore}`}
                className="cred-token-img"
              />
            </div>
          );
        }

        if (locKey.endsWith('_dropTile')) {
          const dropMatch = locKey.match(/^p(\d+)_dropTile$/);
          const domainNum = dropMatch ? dropMatch[1] : locKey.replace('p', '').replace('_dropTile', '');
          const targetPlayerId = String(parseInt(domainNum, 10) - 1);
          const tilesPerPlayer = (INITIAL_PIECE_COUNTS[numPlayers] || INITIAL_PIECE_COUNTS[3]).TILES_PER_PLAYER;
          const targetBankLength = (G?.players?.[targetPlayerId]?.bank || []).length;
          const bankFull = targetBankLength >= tilesPerPlayer;
          const isSelf = targetPlayerId === String(playerID);
          const isReceiverLocked = !validReceivers.includes(targetPlayerId);
          const noTilesLocked = !bankFull && !isSelf && isReceiverLocked;
          const isPendingInDropZone = G?.pendingPlay?.step === 'receipt' || G?.pendingPlay?.step === 'challenge';
          const isPendingReceiver = (!isReplaying && isPendingInDropZone && String(G.pendingPlay.receiverId) === String(targetPlayerId));
          const isStagedReceiver = (selectedReceiverId === targetPlayerId);
          const isDropActive = isPendingReceiver || isStagedReceiver;

          const isZeroCredibility = ((G?.players?.[targetPlayerId]?.credibilityNotchesLost || 0) >= 3);
          const isPendingActive = isPendingReceiver && G?.pendingPlay?.step === 'receipt';
          const isSelfReceiver = isPendingActive && isSelf && !isZeroCredibility;
          const isTargetable = Boolean(selectedTileId) && !isReceiverLocked && !(expertMode && Boolean(selectedReceiverId));
          const isPeekingTile = isSelfReceiver && peekPendingTile && Boolean(G?.pendingPlay?.tileIdPlayed);

          const pLabel = getPlayerLabel ? getPlayerLabel(targetPlayerId) : `Player ${domainNum}`;

          return (
            <div
              key={locKey}
              data-drop-receiver={targetPlayerId}
              className={`domino-tile-container ${isPeekingTile ? 'domino-tile-faceup peeked-tile-container' : isDropActive ? 'domino-tile-facedown' : 'drop-tile-box'} ${!expertMode && isSelfReceiver ? 'peekable-drop-target' : ''} ${!expertMode && isDropActive && !isPeekingTile ? 'active-drop-target' : ''} ${!expertMode && isTargetable && !isDropActive ? 'selectable-drop-target' : ''} ${!expertMode && isReceiverLocked && !isDropActive ? 'self-locked-drop-target' : ''}`}
              style={{
                left: coords.left,
                top: coords.top,
                transform: currentTransform,
                zIndex: 25,
                cursor: isSelfReceiver ? 'pointer' : isReceiverLocked ? 'not-allowed' : isTargetable ? 'pointer' : 'default'
              }}
              onClick={() => {
                if (isSelfReceiver && onTogglePeekTile) {
                  onTogglePeekTile();
                  return;
                }
                if (onSelectReceiver && !isReceiverLocked && isTargetable) {
                  onSelectReceiver(targetPlayerId);
                }
              }}
              title={
                isSelfReceiver ? (peekPendingTile ? "Click to flip face-down" : "Click to flip & view tile privately")
                : isStagedReceiver ? `Tile staged face-down for ${pLabel} (click again to remove)`
                : bankFull ? `${pLabel}'s bank is full (${targetBankLength}/${tilesPerPlayer} tiles)`
                : noTilesLocked ? `${pLabel} has no tiles left to continue with`
                : isReceiverLocked ? `Cannot play to yourself while an opponent with tiles can receive`
                : isTargetable ? `Click to play tile face-down to ${pLabel}`
                : `Drop Zone ${pLabel}`
              }
            >
               {isDropActive ? (
                 isPeekingTile ? (
                   <img
                     src={getTileImageUrl(G.pendingPlay.tileIdPlayed)}
                     alt={G.pendingPlay.tileIdPlayed === '___' ? '' : `Tile ${G.pendingPlay.tileIdPlayed}`}
                     className="domino-tile-svg"
                   />
                 ) : (
                   <img
                     src={getAssetUrl('images/___.svg')}
                     alt="Tile Played Face-Down"
                     title={isSelfReceiver ? "Click to flip & view tile privately" : isStagedReceiver ? `Tile staged face-down for ${pLabel}` : "Tile Played Face-Down"}
                     className="domino-tile-svg"
                   />
                 )
              ) : (
                <span className="drop-tile-label" style={{ transform: `rotate(90deg) scale(${Math.min(1, 6.8 / Math.max(1, pLabel.length))})` }}>{pLabel}</span>
              )}
            </div>
          );
        }

        const bankMatch = locKey.match(/^p(\d+)_bank(\d+)$/);
        if (bankMatch || locKey.endsWith('_bank')) {
          const domainNum = bankMatch ? bankMatch[1] : locKey.replace('p', '').replace('_bank', '');
          const targetPlayerId = String(parseInt(domainNum, 10) - 1);
          const slotIdx = bankMatch ? parseInt(bankMatch[2], 10) - 1 : 0;
          const bankTiles = G && G.players && G.players[targetPlayerId]?.bank || [];
          const bTile = bankTiles[slotIdx];

          if (bTile) {
            if (bTile.faceDown) {
              if (currentPhase === 'bureaucracy') return null;
              return (
                <div
                  key={locKey}
                  className="domino-tile-container domino-tile-facedown"
                  style={{
                    left: coords.left,
                    top: coords.top,
                    transform: currentTransform,
                    zIndex: 11
                  }}
                  title={`Bank Spot ${slotIdx + 1} (Face-Down)`}
                >
                  <img
                    src={getAssetUrl('images/___.svg')}
                    alt="Tile Back"
                    className="domino-tile-svg"
                  />
                </div>
              );
            } else {
              return (
                <div
                  key={locKey}
                  className="domino-tile-container domino-tile-faceup"
                  style={{
                    left: coords.left,
                    top: coords.top,
                    transform: currentTransform,
                    zIndex: 11
                  }}
                  title={`Bank Spot ${slotIdx + 1}: Tile ${bTile.tileId} (Already Face-Up / Spent)`}
                >
                  <img
                    src={getTileImageUrl(bTile.tileId)}
                    alt={bTile.tileId === '___' ? '' : `Tile ${bTile.tileId}`}
                    className="domino-tile-svg"
                  />
                </div>
              );
            }
          }

          return (
            <div
              key={locKey}
              className="domino-tile-container domino-tile-facedown"
              style={{
                left: coords.left,
                top: coords.top,
                transform: currentTransform,
                opacity: 0.15,
                zIndex: 11,
                pointerEvents: 'none'
              }}
            />
          );
        }

        // Regular Board Space (Office / Rostrum / Seat / Community)
        const isSelectedPiece = selectedPieceLoc === locKey;
        const isValidTarget = validDestinations.includes(locKey);
        const isCommunitySpot = locKey === 'community' || locKey.startsWith('community_');
        const piece = currentBoardState[locKey];
        const isLockedCommunityPiece = Boolean(
          locKey.startsWith('community_') &&
          piece &&
          !isCommunityPieceAvailable(piece.type, currentBoardState, G?.community, allowRepeatPiece ? [] : stagedMoves)
        );
        const hasAlreadyMovedInTurn = Boolean(
          !allowRepeatPiece &&
          stagedMoves.length === 1 &&
          ((stagedMoves[0].to === locKey) ||
           (piece && stagedMoves[0]?.pieceId && piece.id === stagedMoves[0].pieceId))
        );
        const isPromotionTarget = validPromotionSpots.includes(locKey);
        const playedPieceColor = (
          !isSelectedPiece && !isValidTarget && !isPromotionTarget
            ? (playedPieceLocColors.get(locKey) || (piece?.id ? playedPieceIdColors.get(piece.id) : null))
            : null
        );
        const isUnclickableOtherPiece = Boolean(
          !isPromotionTarget && (
            isLockedCommunityPiece ||
            hasAlreadyMovedInTurn
          )
        );

        const handleHotspotClick = () => {
          if (shouldSuppressClick() || isUnclickableOtherPiece) return;
          if (isValidTarget && onDestinationClick) {
            onDestinationClick(locKey);
          } else if (onPieceClick) {
            onPieceClick(locKey);
          }
        };

        const isBeingDragged = draggedPiece && draggedPiece.locKey === locKey;

        return (
          <div
            key={locKey}
            data-drop-loc={locKey}
            className={`board-hotspot ${!expertMode && playedPieceColor ? `hotspot-played-${playedPieceColor}` : ''} ${isSelectedPiece ? 'hotspot-selected-piece' : ''} ${!expertMode && isValidTarget ? 'hotspot-valid-target' : ''} ${!expertMode && isPromotionTarget ? 'hotspot-promotion-target' : ''}`}
            style={{
              left: coords.left,
              top: coords.top,
              pointerEvents: isUnclickableOtherPiece ? 'none' : 'auto',
              opacity: isBeingDragged ? 0.25 : isLockedCommunityPiece ? 0.65 : 1,
              touchAction: piece && !isUnclickableOtherPiece ? 'none' : 'auto',
              userSelect: 'none'
            }}
            onPointerDown={(e) => {
              if (piece && !isUnclickableOtherPiece && !isValidTarget && !isPromotionTarget) {
                startPieceDrag(e, locKey, piece);
              }
            }}
            onClick={handleHotspotClick}
            title={
              isPromotionTarget
                ? `Click to promote piece at ${locKey}`
                : hasAlreadyMovedInTurn
                ? 'This piece has already moved in this turn'
                : isLockedCommunityPiece
                ? `${piece.type}s locked until ${piece.type === 'Heel' ? 'Marks' : 'Marks and Heels'} are depleted from Community`
                : isValidTarget
                ? `Click to move piece here (${locKey})`
                : locKey
            }
          >
            {renderPiece(piece, locKey)}

            {!expertMode && isPromotionTarget && (
              <div className="gold-throbbing-circle" style={{ transform: perspectiveRotation ? `translate(-50%, -50%) rotate(${-perspectiveRotation}deg)` : 'translate(-50%, -50%)' }}>
                <div className="gold-circle-pulse" />
              </div>
            )}

            {!expertMode && isValidTarget && !isCommunitySpot && (
              <div className="green-throbbing-circle" style={{ transform: perspectiveRotation ? `translate(-50%, -50%) rotate(${-perspectiveRotation}deg)` : 'translate(-50%, -50%)' }}>
                <div className="green-circle-pulse" />
              </div>
            )}
          </div>
        );
      })}

      {/* Large Center Community Target overlay when community destination is valid */}
      {(() => {
        const commTargetSpot = validDestinations.find(d => d === 'community' || d.startsWith('community_'));
        if (!commTargetSpot) return null;

        const commTargetCoords = activeHotspots['community_target'] || { left: '50%', top: '50%' };
        const diameterPct = getCommunityAreaDiameterPct(activeHotspots);

        return (
          <div
            data-drop-loc={commTargetSpot}
            className={expertMode ? undefined : 'large-community-target'}
            style={{
              left: commTargetCoords.left,
              top: commTargetCoords.top,
              width: `${diameterPct}%`,
              height: `${diameterPct}%`,
              ...(expertMode ? { position: 'absolute', transform: 'translate(-50%, -50%)', borderRadius: '50%', zIndex: 100, cursor: 'pointer' } : {})
            }}
            onClick={(e) => {
              if (!onDestinationClick) return;
              const pos = clientToBoardPct(e.clientX, e.clientY);
              const nearest = findNearestEmptyCommunitySpot(parseFloat(pos.left), parseFloat(pos.top), activeHotspots, currentBoardState);
              onDestinationClick(nearest || commTargetSpot);
            }}
            title={expertMode ? undefined : 'Click or drop anywhere in Community'}
          >
            {!expertMode && (
              <span className="large-community-target-text" style={counterRotationStyle}>
                Move to<br />Community
              </span>
            )}
          </div>
        );
      })()}

      <TurnReplayOverlay
        animatingPiece={animatingPiece}
        animatingTile={animatingTile}
        draggedPiece={draggedPiece}
        perspectiveRotation={perspectiveRotation}
      />
    </div>
  );
}

