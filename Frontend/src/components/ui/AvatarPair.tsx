import { Avatar } from './Avatar';

interface AvatarPairProps {
  meName: string;
  partnerName: string;
  size?: number;
}

export function AvatarPair({ meName, partnerName, size = 28 }: AvatarPairProps) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Avatar name={meName} size={size} scope="user" />
      <div style={{ marginLeft: -8, zIndex: 1 }}>
        <Avatar name={partnerName} size={size} scope="couple" />
      </div>
    </div>
  );
}
