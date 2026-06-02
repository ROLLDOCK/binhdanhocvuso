import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Page, Box, Text, Button } from 'zmp-ui';
import api from '../services/api';
import { loginWithZalo, getStoredUser, type MiniUser } from '../services/auth';

export default function Home() {
  const navigate = useNavigate();
  const [user, setUser] = useState<MiniUser | null>(getStoredUser());
  const [worlds, setWorlds] = useState<any[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      if (!user) {
        try {
          setUser(await loginWithZalo());
        } catch {
          setError('Chưa đăng nhập được Zalo. Hãy mở trong ứng dụng Zalo.');
        }
      }
      try {
        const { data } = await api.get('/worlds');
        setWorlds(data.data);
      } catch {
        /* bỏ qua */
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Page className="page">
      <Box p={4} style={{ background: '#f59e0b', color: 'white' }}>
        <Text size="xLarge" bold>
          Xin chào {user?.fullName ?? 'bạn'} 🐝
        </Text>
        <Text style={{ color: 'white' }}>
          {user?.level?.name ?? 'Mầm số'} · {user?.totalXp ?? 0} điểm · 🔥 {user?.currentStreak ?? 0}
        </Text>
      </Box>

      {error && (
        <Box p={4}>
          <Text style={{ color: '#dc2626' }}>{error}</Text>
        </Box>
      )}

      <Box p={4}>
        <Text size="large" bold>
          Hành trình khám phá
        </Text>
      </Box>
      <Box px={4}>
        {worlds.map((w) => (
          <Button
            key={w.id}
            fullWidth
            variant="secondary"
            className="mb-2 world-btn"
            onClick={() => navigate(`/world/${w.code}`)}
          >
            {w.icon} {w.name} ({w.skillCount})
          </Button>
        ))}
      </Box>

      <Box p={4}>
        <Button fullWidth onClick={() => navigate('/profile')}>
          Hồ sơ của tôi
        </Button>
      </Box>
    </Page>
  );
}
