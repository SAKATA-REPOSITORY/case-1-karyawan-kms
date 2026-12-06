import { useState } from 'react';
import { cn } from '../../lib/cn';

const FEMALE_NAMES = ['ratna', 'nadia', 'siti', 'maya', 'rina', 'sri', 'dewi', 'lilik', 'putri', 'kartika'];

const FALLBACK_PORTRAIT =
    "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64' fill='none'><rect width='64' height='64' rx='10' fill='%23E2E8F0'/><circle cx='32' cy='24' r='11' fill='%2364748B'/><path d='M14 54c2-11 10-16 18-16s16 5 18 16' fill='%2364748B'/></svg>";

const SIZE_MAP = {
    sm: { px: 36, cls: 'h-9 w-9' },
    md: { px: 40, cls: 'h-10 w-10' },
    lg: { px: 56, cls: 'h-14 w-14' },
};

function resolvePortraitUrl(name = '') {
    const lower = name.toLowerCase();
    const isFemale = FEMALE_NAMES.some((token) => lower.includes(token));
    const hash = name ? name.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) : 1;
    const index = (hash % 70) + 1;

    return `https://randomuser.me/api/portraits/${isFemale ? 'women' : 'men'}/${index}.jpg`;
}

export function AvatarInitials({ name = 'Pegawai', size = 'md', className }) {
    const [failed, setFailed] = useState(false);
    const { px, cls } = SIZE_MAP[size] || SIZE_MAP.md;
    const src = failed ? FALLBACK_PORTRAIT : resolvePortraitUrl(name);

    return (
        <img
            src={src}
            alt={`Foto profil ${name}`}
            width={px}
            height={px}
            loading="lazy"
            onError={() => setFailed(true)}
            className={cn(
                'shrink-0 rounded-lg border border-slate-200 bg-slate-100 object-cover',
                cls,
                className,
            )}
        />
    );
}
