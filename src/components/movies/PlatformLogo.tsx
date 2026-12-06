import React, { useState } from 'react';

interface PlatformLogoProps {
  platformKey: string;
  name: string;
}

const PLATFORM_LOGOS: Record<string, { url: string; className?: string }> = {
  netflix: {
    url: 'https://m.media-amazon.com/images/I/31JfJ6dXD9L.png',
    className: 'mix-blend-lighten max-h-12 sm:max-h-14',
  },
  prime: {
    url: 'https://i.pcmag.com/imagery/reviews/02dIsBiVpmVTMeXkrKxWy0W-final-thoughts..v1772206630.png',
    className: 'mix-blend-lighten max-h-12 sm:max-h-14',
  },
  hotstar: {
    url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcvC4cdEq_5Rm9gfUkA8dtYWVdLiPieDMd4uo7aTSaU17A8po6nb9pNqU&s=10',
    className: 'rounded-lg max-h-12 sm:max-h-14',
  },
  apple: {
    url: 'https://www.apple.com/v/apple-tv/c/images/meta/apple-tv__ft1nltyknfmi_og.png?202610160431',
    className: 'mix-blend-lighten max-h-12 sm:max-h-14 rounded-lg',
  },
  max: {
    url: 'https://variety.com/wp-content/uploads/2023/04/Max-Logo-Warner-Bros.-Discovery.png',
    className: 'max-h-11 sm:max-h-12 rounded-lg',
  },
  hulu: {
    url: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQz7gvCTi57419xju3Ki53W91SJXVbIoz8JjekiZfwPuA&s',
    className: 'rounded-lg max-h-11 sm:max-h-12',
  },
  paramount: {
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Paramount_Plus.svg?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original',
    className: 'brightness-0 invert max-h-11 sm:max-h-12',
  },
  peacock: {
    url: 'https://m.media-amazon.com/images/S/vcaws-image-intake-bucket-prod/71ae7a787b1bac12cd7edb70fc8461bf._BR-6_AC_SX1000_FMpng_.png',
    className: 'max-h-11 sm:max-h-12',
  },
  sonyliv: {
    url: 'https://upload.wikimedia.org/wikipedia/commons/f/f7/SonyLIV_2020.png?utm_source=en.wikipedia.org&utm_campaign=index&utm_content=original',
    className: 'max-h-11 sm:max-h-12',
  },
  zee5: {
    url: 'https://www.medianews4u.com/wp-content/uploads/2025/06/Zee-5.jpg',
    className: 'mix-blend-lighten max-h-12 sm:max-h-14 rounded-lg',
  },
  crunchyroll: {
    url: 'https://cdn.simpleicons.org/crunchyroll/F47521',
    className: 'max-h-9 sm:max-h-10',
  },
};

export const PlatformLogo: React.FC<PlatformLogoProps> = ({ platformKey, name }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const logo = PLATFORM_LOGOS[platformKey];

  if (!logo || imgFailed) {
    return <span className="text-white font-bold text-base sm:text-lg select-none">{name}</span>;
  }

  return (
    <img
      src={logo.url}
      alt={name}
      loading="lazy"
      onError={() => setImgFailed(true)}
      className={`w-auto max-w-[135px] sm:max-w-[155px] object-contain select-none ${logo.className || 'max-h-12'}`}
    />
  );
};
