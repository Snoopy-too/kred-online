import React from 'react';
import { BUREAUCRACY_PRICES, TILES } from '../../domain/types.js';
import { getTileImageUrl } from '../../utils/assets.js';

function KPrice({ amount, highlighted = false }) {
  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'baseline',
      gap: '2px',
      fontWeight: 700,
      color: highlighted ? '#facc15' : 'var(--accent-gold)'
    }}>
      <span className="k-strike" style={{ fontSize: '18px', fontWeight: 800, lineHeight: 1 }}>K</span>
      <span>{amount}</span>
    </span>
  );
}

export function BureaucracyPanel({
  myPlayer,
  isMyTurn,
  moves,
  numPlayers,
  selectedPromotion = null,
  highlightedMoveTiers = new Set(),
  handlePromoteSelected = null,
  handleRestoreCred = null,
  G,
  playerID,
  expertMode = false,
  effectiveFunding = null,
  effectiveCredNotchesLost = null,
  stagedCount = 0,
  onResetTurn = null,
  onFinishTurn = null,
  onReplayMoves = null,
  isReplaying = false
}) {
  const pId = String(playerID);
  const isChallengerReward = G?.pendingPlay?.step === 'challengerReward' && String(G?.pendingPlay?.successfulChallengerId) === pId;
  const prices = BUREAUCRACY_PRICES[numPlayers] || BUREAUCRACY_PRICES[3];

  const facedownTiles = (myPlayer.bank || []).filter((item) => item.faceDown && item.tileId && item.tileId !== 'HIDDEN');
  const facedownFunding = facedownTiles.reduce((sum, item) => sum + (TILES[item.tileId]?.funding || 0), 0);
  const funding = effectiveFunding !== null ? effectiveFunding : (isChallengerReward ? facedownFunding : (myPlayer.funding || 0));
  const credibilityNotchesLost = effectiveCredNotchesLost !== null ? effectiveCredNotchesLost : (myPlayer.credibilityNotchesLost || 0);
  const currentCred = Math.max(0, 3 - credibilityNotchesLost);

  const rowStyle = (highlighted = false) => ({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    padding: '5px 8px',
    margin: '0 -8px',
    borderRadius: '6px',
    fontSize: '13px',
    color: highlighted ? '#ffffff' : 'var(--text-main)',
    background: highlighted ? 'rgba(200, 155, 60, 0.22)' : 'transparent',
    transition: 'background 0.15s ease',
    lineHeight: 1.35
  });

  const sectionHeadingStyle = {
    fontSize: '12px',
    fontWeight: 700,
    color: 'var(--accent-gold)',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
    margin: '12px 0 4px'
  };

  const actionBtnStyle = {
    fontSize: '12px',
    padding: '4px 10px',
    whiteSpace: 'nowrap',
    flexShrink: 0
  };

  return (
    <div className="turn-builder-card">
      <div className="turn-card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3>{isChallengerReward ? 'Challenge Reward' : 'Bureaucracy'}</h3>
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '5px', fontSize: '15px', fontWeight: 700, color: 'var(--accent-gold)' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Funding</span>
          <span className="k-strike" style={{ fontSize: '22px', fontWeight: 900, lineHeight: 1 }}>K</span>
          <span style={{ fontSize: '18px', fontWeight: 800 }}>{funding}</span>
        </span>
      </div>

      {(() => {
        const canAct = Boolean(isMyTurn || isChallengerReward);
        return (
        <div>
          <p style={{ margin: '2px 0 8px', fontSize: '12px', color: 'var(--text-muted)' }}>
            {!canAct
              ? 'Waiting for your Bureaucracy turn...'
              : isChallengerReward
              ? 'Select a piece on the board to spend your face-down tile funding on 1 action.'
              : 'Click or drag any piece on the board to promote or move it.'}
          </p>

          {!isChallengerReward && facedownTiles.length > 0 && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '4px',
              alignItems: 'center',
              margin: '0 0 10px',
              padding: '8px',
              background: 'rgba(66, 54, 46, 0.92)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px'
            }}>
              {facedownTiles.map((item, idx) => {
                const tileFunding = TILES[item.tileId]?.funding || 0;
                return (
                  <img
                    key={`${item.tileId}-${idx}`}
                    src={getTileImageUrl(item.tileId)}
                    alt={item.tileId === '___' ? '' : `Tile ${item.tileId}`}
                    title={`Tile ${item.tileId} (K${tileFunding})`}
                    style={{ width: '32px', height: 'auto', aspectRatio: '2.5 / 5', objectFit: 'contain', flexShrink: 0 }}
                  />
                );
              })}
            </div>
          )}

          {!isChallengerReward && (
            <>
              <div style={{ ...sectionHeadingStyle, marginTop: '4px' }}>Restore Credibility</div>
              <div style={rowStyle(false)}>
                <span>
                  <KPrice amount={prices.RESTORE_CRED} /> to restore 1 notch{' '}
                  <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>({currentCred}/3)</span>
                </span>
                <button
                  className="btn btn-primary"
                  style={actionBtnStyle}
                  disabled={!canAct || funding < prices.RESTORE_CRED || credibilityNotchesLost === 0}
                  onClick={() => {
                    if (handleRestoreCred) handleRestoreCred();
                    else moves?.buyBureaucracyAction({ actionType: 'RESTORE_CRED' });
                  }}
                >
                  Restore
                </button>
              </div>
            </>
          )}

          <div style={sectionHeadingStyle}>
            Select a Piece to Promote{' '}
            <span style={{ fontWeight: 400, textTransform: 'none', color: 'var(--text-muted)', fontSize: '11px' }}>
              (Mark → Heel, Heel → Pawn)
            </span>
          </div>
          {[
            { key: 'PROMOTE_SEAT', label: 'Seat', price: prices.PROMOTE_SEAT },
            { key: 'PROMOTE_ROSTRUM', label: 'Rostrum', price: prices.PROMOTE_ROSTRUM },
            { key: 'PROMOTE_OFFICE', label: 'Office', price: prices.PROMOTE_OFFICE }
          ].map((item) => {
            const isSelected = canAct && selectedPromotion?.actionType === item.key;
            const isHighlighted = !expertMode && isSelected;
            return (
              <div key={item.key} style={rowStyle(isHighlighted)}>
                <span><KPrice amount={item.price} highlighted={isHighlighted} /> — {item.label}</span>
                {isSelected && (
                  <button
                    className="btn btn-primary"
                    style={actionBtnStyle}
                    disabled={!selectedPromotion.canPromote}
                    onClick={handlePromoteSelected}
                    title={
                      !selectedPromotion.canAfford
                        ? 'Insufficient funding'
                        : !selectedPromotion.canUpgradeType
                        ? 'Piece cannot be promoted further or none left in Community'
                        : `Promote this ${item.label} piece to ${selectedPromotion.targetType}`
                    }
                  >
                    Promote
                  </button>
                )}
              </div>
            );
          })}

          <div style={sectionHeadingStyle}>Select a Piece to Move</div>
          {[
            { key: 'BASIC_ACTION', label: 'to Advance, Withdraw or Organize', price: prices.BASIC_ACTION },
            { key: 'EXTRA_ACTION', label: 'to Assist, Remove or Influence', price: prices.EXTRA_ACTION }
          ].map((item) => {
            const isHighlighted = !expertMode && canAct && highlightedMoveTiers?.has?.(item.key);
            return (
              <div key={item.key} style={rowStyle(isHighlighted)}>
                <span><KPrice amount={item.price} highlighted={isHighlighted} /> {item.label}</span>
              </div>
            );
          })}

          {!isChallengerReward && canAct && (
            <div className="turn-actions-row" style={{ marginTop: '14px' }}>
              {!expertMode && canAct && stagedCount > 0 && onResetTurn && (
                <button
                  className="btn btn-secondary reset-turn-btn"
                  onClick={onResetTurn}
                  title="Reset staged bureaucracy moves"
                >
                  ↺ Reset
                </button>
              )}
              <button
                className={`btn btn-primary finish-turn-btn ${canAct ? 'active-finish' : ''}`}
                disabled={!canAct}
                onClick={() => {
                  if (onFinishTurn) onFinishTurn();
                  else moves?.endBureaucracyTurn();
                }}
              >
                Finish Turn
              </button>
            </div>
          )}
        </div>
        );
      })()}
    </div>
  );
}
