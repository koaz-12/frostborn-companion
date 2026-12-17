import React, { useEffect, useState } from 'react';
import { Rarity } from '../../types';

interface ItemIconProps {
  id: string;
  fallbackEmoji: string;
  name?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

export const ItemIcon: React.FC<ItemIconProps> = ({
  id,
  fallbackEmoji,
  name,
  className = '',
  size = 'md'
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [id]);

  const sizeClasses = {
    xs: 'w-4 h-4 text-xs',
    sm: 'w-5 h-5 text-sm',
    md: 'w-8 h-8 text-2xl',
    lg: 'w-11 h-11 text-3xl',
    xl: 'w-14 h-14 text-4xl'
  };

  const imageSrc = `./items/${id}.png`;

  if (!imageError) {
    return (
      <span className={`inline-flex items-center justify-center flex-shrink-0 ${className}`}>
        <img
          src={imageSrc}
          alt={name || id}
          className={`${sizeClasses[size]} object-contain rpg-sprite`}
          onError={() => setImageError(true)}
          loading="lazy"
        />
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center justify-center flex-shrink-0 select-none ${sizeClasses[size]} ${className}`}
      role="img"
      aria-label={name || id}
    >
      {fallbackEmoji}
    </span>
  );
};

export type ItemSlotTone = Rarity | 'gold' | 'default';

interface ItemSlotProps {
  id: string;
  fallbackEmoji: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  tone?: ItemSlotTone;
  className?: string;
}

export const ItemSlot: React.FC<ItemSlotProps> = ({
  id,
  fallbackEmoji,
  name,
  size = 'md',
  tone = 'default',
  className = ''
}) => {
  const boxClasses = {
    sm: 'w-9 h-9',
    md: 'w-12 h-12',
    lg: 'w-14 h-14',
    xl: 'w-16 h-16'
  };

  const iconSizeMap: Record<'sm' | 'md' | 'lg' | 'xl', 'sm' | 'md' | 'lg' | 'xl'> = {
    sm: 'sm',
    md: 'md',
    lg: 'lg',
    xl: 'xl'
  };

  const frameClass =
    tone === 'default' ? 'rpg-slot-frame' : `rpg-slot-frame rpg-slot-frame-${tone}`;

  return (
    <span className={`${frameClass} ${className}`}>
      <span className={`rpg-slot ${boxClasses[size]}`}>
        <ItemIcon id={id} fallbackEmoji={fallbackEmoji} name={name} size={iconSizeMap[size]} />
      </span>
    </span>
  );
};
