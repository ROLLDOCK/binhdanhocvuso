import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Page, Box, Text, Button, Header } from 'zmp-ui';
import api from '../services/api';

const STEP_LABEL: Record<string, string> = {
  recognize: '1. Nhận diện',
  understand: '2. Hiểu',
  practice: '3. Thực hành',
};

export default function Skill() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [skill, setSkill] = useState<any>(null);

  const load = () => api.get(`/skills/${id}`).then(({ data }) => setSkill(data.data)).catch(() => {});
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!skill)
    return (
      <Page className="page">
        <Box p={4}>
          <Text>Đang tải...</Text>
        </Box>
      </Page>
    );

  const lessonsOf = (s: string) => skill.lessons.filter((l: any) => l.step === s);
  const mark = async (s: string) => {
    await api.post(`/skills/${id}/step`, { step: s });
    load();
  };
  const owe = async () => {
    await api.post(`/skills/${id}/owe`);
    navigate('/profile');
  };

  return (
    <Page className="page">
      <Header title={skill.name} />
      <Box p={4}>
        {(['recognize', 'understand', 'practice'] as const).map((st) => (
          <Box key={st} style={{ marginBottom: 20 }}>
            <Text size="large" bold>
              {STEP_LABEL[st]}
            </Text>
            {lessonsOf(st).map((l: any) => (
              <Text key={l.id} style={{ marginTop: 4 }}>
                {l.content}
              </Text>
            ))}
            {st !== 'practice' ? (
              <Button size="small" style={{ marginTop: 8 }} onClick={() => mark(st)}>
                Đã hiểu
              </Button>
            ) : (
              <Button size="small" variant="secondary" style={{ marginTop: 8 }} onClick={owe}>
                Để sau (cho nợ)
              </Button>
            )}
          </Box>
        ))}
      </Box>
    </Page>
  );
}
