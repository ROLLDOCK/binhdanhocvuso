import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import api from '@/lib/api';
import { SkillCard, type SkillCardData } from '@/components/SkillCard';
import { Spinner } from '@/components/ui/spinner';

interface SkillItem extends SkillCardData {
  worldName: string;
}

export default function World() {
  const { code } = useParams();
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/skills?world=${code}`).then((r) => setSkills(r.data.data)).finally(() => setLoading(false));
  }, [code]);

  if (loading) return <Spinner label="Đang tải kỹ năng..." />;

  return (
    <div className="flex flex-col gap-4">
      <Link to="/journey" className="flex items-center gap-1 font-semibold text-honey-600">
        <ArrowLeft className="h-5 w-5" /> Hành trình
      </Link>
      <h1 className="text-2xl font-extrabold">{skills[0]?.worldName ?? 'Kỹ năng'}</h1>
      <div className="flex flex-col gap-3">
        {skills.map((s) => (
          <SkillCard key={s.id} skill={s} />
        ))}
      </div>
    </div>
  );
}
