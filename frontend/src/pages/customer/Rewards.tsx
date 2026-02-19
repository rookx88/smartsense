import { useEffect, useState } from 'react';
import { useRewardsStore } from '../../stores/rewardsStore';
import { useAuthStore } from '../../stores/authStore';

const isMobile = () => window.innerWidth <= 768;

export default function Rewards() {
  const { balance, history, fetchBalance, fetchHistory, redeem, loading } = useRewardsStore();
  const { user } = useAuthStore();
  const [redeemPoints, setRedeemPoints] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchBalance();
    fetchHistory();
  }, [fetchBalance, fetchHistory]);

  const handleRedeem = async () => {
    const points = parseInt(redeemPoints);
    if (!points || points < 500) {
      setMessage('Minimum redemption is 500 points ($5.00)');
      return;
    }

    if (balance && points > balance.redeemable_points) {
      setMessage('Insufficient points');
      return;
    }

    setRedeeming(true);
    setMessage('');
    try {
      const code = await redeem(points);
      setMessage(`Redemption successful! Gift card code: ${code}`);
      setRedeemPoints('');
    } catch (error: any) {
      setMessage(error.message || 'Redemption failed');
    } finally {
      setRedeeming(false);
    }
  };

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'expert': return '#9b59b6';
      case 'trusted': return '#3498db';
      case 'standard': return '#27ae60';
      default: return '#95a5a6';
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: 'clamp(1.5rem, 5vw, 2rem)' }}>Rewards</h1>

      {balance && (
        <div style={{ 
          marginTop: '2rem', 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(250px, 100%), 1fr))', 
          gap: '1rem' 
        }}>
          <div style={{ 
            padding: 'clamp(1rem, 3vw, 1.5rem)', 
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(30px) saturate(200%)',
            WebkitBackdropFilter: 'blur(30px) saturate(200%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '20px', 
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
          }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 5vw, 2rem)', color: '#3498db' }}>{balance.total_points}</h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.95rem' }}>Total Points</p>
            <p style={{ marginTop: '0.5rem', fontSize: 'clamp(1rem, 3vw, 1.2rem)', color: 'rgba(255, 255, 255, 0.9)' }}>
              ${(balance.total_points / 100).toFixed(2)}
            </p>
          </div>
          <div style={{ 
            padding: 'clamp(1rem, 3vw, 1.5rem)', 
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(30px) saturate(200%)',
            WebkitBackdropFilter: 'blur(30px) saturate(200%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '20px', 
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
          }}>
            <h2 style={{ fontSize: 'clamp(1.75rem, 5vw, 2rem)', color: '#27ae60' }}>{balance.trust_score}</h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.95rem' }}>Trust Score</p>
            <span
              style={{
                display: 'inline-block',
                marginTop: '0.5rem',
                padding: '0.25rem 0.75rem',
                backgroundColor: getTierColor(balance.reward_tier),
                color: 'white',
                borderRadius: '4px',
                fontSize: '0.85rem',
                textTransform: 'capitalize',
              }}
            >
              {balance.reward_tier}
            </span>
          </div>
        </div>
      )}

      {balance && balance.total_points >= 500 && (
        <div style={{ 
          marginTop: '2rem', 
          padding: 'clamp(1rem, 3vw, 1.5rem)', 
          background: 'rgba(255, 255, 255, 0.1)',
          backdropFilter: 'blur(30px) saturate(200%)',
          WebkitBackdropFilter: 'blur(30px) saturate(200%)',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          borderRadius: '20px', 
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
        }}>
          <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)', color: 'white' }}>Redeem Points</h2>
          <p style={{ color: 'rgba(255, 255, 255, 0.7)', marginTop: '0.5rem', fontSize: '0.95rem' }}>Minimum: 500 points ($5.00)</p>
          {message && (
            <div style={{
              marginTop: '1rem',
              padding: '0.75rem',
              backgroundColor: message.includes('successful') ? '#d4edda' : '#f8d7da',
              color: message.includes('successful') ? '#155724' : '#721c24',
              borderRadius: '4px',
              fontSize: '0.9rem',
            }}>
              {message}
            </div>
          )}
          <div style={{ 
            marginTop: '1rem', 
            display: 'flex', 
            flexDirection: isMobile() ? 'column' : 'row',
            gap: '1rem' 
          }}>
            <input
              type="number"
              value={redeemPoints}
              onChange={(e) => setRedeemPoints(e.target.value)}
              placeholder="Points to redeem"
              min="500"
              max={balance.redeemable_points}
              style={{ 
                flex: 1, 
                padding: '0.875rem', 
                background: 'rgba(255, 255, 255, 0.1)',
                backdropFilter: 'blur(30px) saturate(200%)',
                WebkitBackdropFilter: 'blur(30px) saturate(200%)',
                border: '1px solid rgba(255, 255, 255, 0.15)', 
                borderRadius: '12px',
                fontSize: '16px',
                minHeight: '44px',
                color: 'white',
                outline: 'none',
              }}
            />
            <button
              onClick={handleRedeem}
              disabled={redeeming || !redeemPoints}
              style={{
                padding: '0.875rem 2rem',
                backgroundColor: redeeming ? '#95a5a6' : '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: redeeming ? 'not-allowed' : 'pointer',
                minHeight: '44px',
                whiteSpace: 'nowrap',
                width: isMobile() ? '100%' : 'auto',
              }}
            >
              {redeeming ? 'Redeeming...' : 'Redeem'}
            </button>
          </div>
        </div>
      )}

      <div style={{ marginTop: '2rem' }}>
        <h2 style={{ fontSize: 'clamp(1.25rem, 4vw, 1.5rem)' }}>Reward History</h2>
        {loading ? (
          <div style={{ marginTop: '1rem', textAlign: 'center' }}>Loading...</div>
        ) : history.length === 0 ? (
          <div style={{ 
            marginTop: '1rem', 
            padding: '2rem', 
            textAlign: 'center', 
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(30px) saturate(200%)',
            WebkitBackdropFilter: 'blur(30px) saturate(200%)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '20px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
            color: 'rgba(255, 255, 255, 0.7)',
          }}>
            No transactions yet
          </div>
        ) : (
          <div style={{ marginTop: '1rem', display: 'grid', gap: '0.75rem' }}>
            {history.map((transaction) => (
              <div
                key={transaction.id}
                style={{
                  padding: 'clamp(0.75rem, 2vw, 1rem)',
                  background: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(30px) saturate(200%)',
                  WebkitBackdropFilter: 'blur(30px) saturate(200%)',
                  border: '1px solid rgba(255, 255, 255, 0.15)',
                  borderRadius: '20px',
                  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.15), 0 1px 0 rgba(255, 255, 255, 0.1) inset',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 'bold', fontSize: 'clamp(0.95rem, 2.5vw, 1rem)', color: 'white' }}>+{transaction.points} points</p>
                  <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.85rem', wordBreak: 'break-word' }}>
                    {transaction.reason.replace('_', ' ')} • {new Date(transaction.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

