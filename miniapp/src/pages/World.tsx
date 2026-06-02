import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Page, Box, Button, Header } from 'zmp-ui';
import api from '../services/api';

export default function World() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [skills, setSkills] = useState<any[]>([]);

  useEffect(() => {
    api.get(`/skills?world=${code}`).then(({ data }) => setSkills(data.data)).catch(() => {});
  }, [code]);

  return (
    <Page className="page">
      <Header title={skills[0]?.worldName ?? 'Kỹ năng'} />
      <Box p={4}>
        {skills.map((s) => (
          <Button
            key={s.id}
            fullWidth
            variant="secondary"
            className="mb-2 world-btn"
            onClick={() => navigate(`/skill/${s.id}`)}
          >
            {s.name} · {s.progress?.progressPercent ?? 0}%
          </Button>
        ))}
      </Box>
    </Page>
  );
}
