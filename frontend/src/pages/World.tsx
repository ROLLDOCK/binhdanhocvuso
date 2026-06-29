import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Sprout } from 'lucide-react';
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
      <Link to="/journey" className="flex items-center gap-1 font-semibold text-honey-700">
        <ArrowLeft className="h-5 w-5" /> Hành trình
      </Link>
      <h1 className="text-2xl font-extrabold">{skills[0]?.worldName ?? 'Kỹ năng'}</h1>
      {skills.length === 0 ? (
        <div className="mt-6 flex flex-col items-center gap-3 text-center text-slate-500">
          <Sprout className="h-12 w-12 text-honey-500" />
          <p className="text-lg">Thế giới này chưa có kỹ năng. Hãy quay lại sau nhé!</p>
          <Link to="/journey" className="font-bold text-honey-700">← Chọn thế giới khác</Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {skills.map((s) => (
            <SkillCard key={s.id} skill={s} />
          ))}
        </div>
      )}
    </div>
  );
}
