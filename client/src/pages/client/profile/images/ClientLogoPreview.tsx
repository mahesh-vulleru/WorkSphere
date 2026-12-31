import { useEffect, useState } from 'react';
import { Building2, UserRound } from 'lucide-react';

export function useImageUrl(image?: Blob) {
  const [resource, setResource] = useState<{ image: Blob; url: string }>();
  useEffect(() => {
    if (!image) {
      setResource(undefined);
      return;
    }
    const url = URL.createObjectURL(image);
    setResource({ image, url });
    return () => URL.revokeObjectURL(url);
  }, [image]);
  return resource?.image === image ? resource?.url : undefined;
}

interface Props {
  image?: Blob;
  name: string;
  company?: boolean;
  circle?: boolean;
}

export function ClientLogoPreview({ image, name, company = false, circle = !company }: Props) {
  const url = useImageUrl(image);
  const initials = name.trim().split(/\s+/).filter((_, i, words) => !i || i === words.length - 1)
    .map(word => Array.from(word)[0]).join('').toUpperCase();
  const Icon = company ? Building2 : UserRound;
  return (
    <span className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden bg-brand-100 text-xl font-bold text-brand-700 ${circle ? 'rounded-full' : 'rounded-xl'}`}>
      {url ? <img className="h-full w-full object-cover" src={url} alt={company ? 'Company logo' : 'Profile photo'} />
        : initials || <Icon aria-hidden />}
    </span>
  );
}
