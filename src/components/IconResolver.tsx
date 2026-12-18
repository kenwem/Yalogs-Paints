import {
  Award,
  BookOpen,
  GraduationCap,
  Heart,
  Leaf,
  ShieldCheck,
} from 'lucide-react';

interface IconResolverProps {
  name?: string;
  className?: string;
}

export default function IconResolver({
  name,
  className = 'w-6 h-6',
}: IconResolverProps) {
  switch (name) {
    case 'GraduationCap':
      return <GraduationCap className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'Leaf':
      return <Leaf className={className} />;
    case 'Heart':
      return <Heart className={className} />;
    case 'BookOpen':
      return <BookOpen className={className} />;
    case 'ShieldCheck':
    default:
      return <ShieldCheck className={className} />;
  }
}
