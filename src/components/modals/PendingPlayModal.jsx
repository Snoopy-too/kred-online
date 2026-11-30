import React, { useState, useEffect } from 'react';
import { getActiveChallenger, getPendingPlayActivePlayer } from '../../domain/board.js';
import { BUREAUCRACY_PRICES, TILES } from '../../domain/types.js';
import { getTileImageUrl } from '../../utils/assets.js';
import { OutcomeNoticeCard, isSupportedOutcomeNotice } from '../sidebar/OutcomeNoticeCard.jsx';

export function PendingPlayModal({
  G, playerID, moves, peekPendingTile = false, onTogglePeekTile,
  onReplayPieceMoves = null, isReplaying = false,
  getPlayerLabel = null, expertMode = false
}) {
  const myPlayer = (G && G.players && G.players[playerID]) || {};
  const isZeroCredibility = (myPlayer.credibilityNotchesLost || 0) >= 3;
  const isFullCredibility = (myPlayer.credibilityNotchesLost || 0) === 0;

  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    setIsProcessing(false);
  }, [G]);

  const handleAction = (actionFn) => {
    setIsProcessing(true);
    actionFn();
  };

  if (!G || !G.pendingPlay) return null;

  const pp = G.pendingPlay;
  const isReceiver = String(playerID) === String(pp.receiverId);
  const activeChallenger = getActiveChallenger(G);
  const isChallenger = String(playerID) === String(activeChallenger);
  const isRewardChallenger = String(playerID) === String(pp.successfulChallengerId);
  const hasPieceMoves = Boolean(pp.movesMade && pp.movesMade.length > 0);

  const replayBtn = !expertMode && hasPieceMoves && onReplayPieceMoves && (
    <button
      className="btn btn-secondary reset-turn-btn"
      onClick={onReplayPieceMoves}
      disabled={isReplaying}
    >
      {isReplaying ? 'Replaying...' : 'Replay Moves'}
    </button>
  );

  return (
    <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', flex: 1 }}>
      {isProcessing && (
        <div style={{
          position: 'absolute', inset: 0,
          background: 'rgba(0, 0, 0, 0.55)', zIndex: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: '8px', color: '#fff', fontWeight: 'bold'
        }}>
          Updating...
        </div>
      )}

      <div style={{ opacity: isProcessing ? 0.4 : 1, pointerEvents: isProcessing ? 'none' : 'auto', display: 'flex', flexDirection: 'column', flex: 1 }}>
        {pp.step === 'receipt' && isReceiver ? (
          <>
            <div className="turn-card-header">
              <h3>Receive Tile</h3>
            </div>
            <div className="btn-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
              {(!isZeroCredibility || replayBtn) && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(0, 1fr))', gap: '8px' }}>
                  {!isZeroCredibility && (
                    <button
                      className="btn btn-secondary reset-turn-btn"
                      onClick={onTogglePeekTile}
                    >
                      {peekPendingTile ? 'Hide Tile' : 'Peek Tile'}
                    </button>
                  )}
                  {replayBtn}
                </div>
              )}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(0, 1fr))', gap: '8px' }}>
                {pp.playType !== 'Honest' && !isZeroCredibility && (
                  <button
                    className="btn btn-danger"
                    onClick={() => handleAction(() => moves?.rejectTile())}
                  >
                    Expose
                  </button>
                )}
                <button
                  className="btn btn-success"
                  onClick={() => handleAction(() => moves?.acceptTile())}
                >
                  Accept
                </button>
              </div>
            </div>
          </>
        ) : pp.step === 'challenge' && isChallenger ? (
          <>
            <div className="turn-card-header">
              <h3>Challenge?</h3>
            </div>
            <div className="btn-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
              {replayBtn}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <button
                  className="btn btn-danger"
                  onClick={() => handleAction(() => moves?.challengeTile())}
                >
                  Challenge
                </button>
                <button
                  className="btn btn-success"
                  onClick={() => handleAction(() => moves?.passChallenge())}
                >
                  Pass
                </button>
              </div>
            </div>
          </>
        ) : pp.step === 'challengerReward' && isRewardChallenger ? (
          (() => {
            const facedownTiles = (myPlayer.bank || []).filter((item) => item.faceDown);
            const facedownFunding = facedownTiles.reduce((sum, item) => sum + (TILES[item.tileId]?.funding || 0), 0);
            const prices = BUREAUCRACY_PRICES[G?.numPlayers || 3] || BUREAUCRACY_PRICES[3];
            const isNoRewardAvailable = isFullCredibility && facedownFunding < prices.PROMOTE_SEAT;
            return (
              <div className="reexecute-tile-banner challenger-reward-banner" style={{ flex: 1, margin: 0, padding: '8px 10px', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'space-between', gap: '5px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <span style={{ fontSize: '16px', fontWeight: 900, color: '#4ade80', textTransform: 'uppercase', letterSpacing: '0.5px', lineHeight: 1.15 }}>
                    Choose Reward
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-main)', lineHeight: 1.3 }}>
                    {isNoRewardAvailable
                      ? 'Your credibility is impeccable and your humble earnings can only afford you the peace of mind that order has been restored and the wicked have been punished.'
                      : isFullCredibility
                      ? 'Use your funding for 1 Bureaucracy move.'
                      : 'Select your token to restore 1 notch or use your funding for 1 Bureaucracy move.'}
                  </span>
                </div>
                {isNoRewardAvailable ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {facedownTiles.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                        {facedownTiles.map((item, idx) => {
                          const tileFunding = TILES[item.tileId]?.funding || 0;
                          return (
                            <img
                              key={`${item.tileId}-${idx}`}
                              src={getTileImageUrl(item.tileId)}
                              alt={item.tileId === '___' ? '' : `Tile ${item.tileId}`}
                              title={`Tile ${item.tileId} (K${tileFunding})`}
                              style={{ width: '24px', height: 'auto', aspectRatio: '2.5 / 5', objectFit: 'contain', flexShrink: 0 }}
                            />
                          );
                        })}
                      </div>
                    )}
                    <button
                      className="btn btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => handleAction(() => moves?.claimChallengerCredibility())}
                    >
                      Excelsior!
                    </button>
                  </div>
                ) : (
                  <>
                    {facedownTiles.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', alignItems: 'center' }}>
                        {facedownTiles.map((item, idx) => {
                          const tileFunding = TILES[item.tileId]?.funding || 0;
                          return (
                            <img
                              key={`${item.tileId}-${idx}`}
                              src={getTileImageUrl(item.tileId)}
                              alt={item.tileId === '___' ? '' : `Tile ${item.tileId}`}
                              title={`Tile ${item.tileId} (K${tileFunding})`}
                              style={{ width: isFullCredibility ? '26px' : '30px', height: 'auto', aspectRatio: '2.5 / 5', objectFit: 'contain', flexShrink: 0 }}
                            />
                          );
                        })}
                      </div>
                    )}
                    {isFullCredibility && (
                      <button
                        className="btn btn-danger"
                        style={{ width: '100%' }}
                        onClick={() => handleAction(() => moves?.claimChallengerCredibility())}
                      >
                        Skip Reward
                      </button>
                    )}
                  </>
                )}
              </div>
            );
          })()
        ) : isSupportedOutcomeNotice(G?.lastOutcomeNotice) ? (
          <OutcomeNoticeCard
            notice={G.lastOutcomeNotice}
            playerID={playerID}
            getPlayerLabel={getPlayerLabel}
            waitingLabel={(() => {
              const activeId = getPendingPlayActivePlayer(G);
              const name = activeId !== null && getPlayerLabel ? getPlayerLabel(activeId) : null;
              return name ? `Waiting for ${name}...` : 'Waiting...';
            })()}
          />
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '17px', fontWeight: 600, textAlign: 'center' }}>
            {(() => {
              const activeId = getPendingPlayActivePlayer(G);
              const name = activeId !== null && getPlayerLabel ? getPlayerLabel(activeId) : null;
              return name ? `Waiting for ${name}...` : 'Waiting...';
            })()}
          </div>
        )}
      </div>
    </div>
  );
}
