import Image from 'next/image';
import './case-mark.css';

type CaseMarkProps = {
  item: { name: string; logo: string | null };
  eager?: boolean;
};

export function CaseMark({item, eager = false}: CaseMarkProps) {
  return <div className="case-mark">
    {item.logo
      ? <Image src={item.logo} alt={item.name} width={300} height={180}
          sizes="(max-width: 600px) 225px, 300px"
          loading={eager ? 'eager' : 'lazy'} draggable={false} />
      : <strong>{item.name}</strong>}
  </div>;
}
