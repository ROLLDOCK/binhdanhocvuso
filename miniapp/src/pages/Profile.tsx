import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Page, Box, Text, Button, Header } from 'zmp-ui';
import api from '../services/api';

export default function Profile() {
  const navigate = useNavigate();
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    api.get('/users/me').then(({ data }) => setMe(data.data)).catch(() => {});
  }, []);

  return (
    <Page className="page">
      <Header title="Hồ sơ" />
      <Box p={4}>
        <Text size="xLarge" bold>
          {me?.fullName ?? '...'}
        </Text>
        <Text style={{ marginTop: 4 }}>
          {me?.level?.name ?? 'Mầm số'} · {me?.totalXp ?? 0} điểm · 🔥 {me?.currentStreak ?? 0}
        </Text>
        <Button fullWidth style={{ marginTop: 20 }} onClick={() => navigate('/')}>
          Về trang chủ
        </Button>
      </Box>
    </Page>
  );
}
