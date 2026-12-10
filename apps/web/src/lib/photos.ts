import type { PageKey } from '../i18n/pages'

// Licensed stand-in photographs (Wikimedia Commons, via the design skill's photos.mjs), until the team
// shoot on 20 Dec replaces them. Never shown as Atlantic's own people or office. Licence proof for each:
// docs/licences/<id>.md. Files: public/assets/img.

export type Photo = {
  id: string
  src: string
  srcset: string
  width: number
  height: number
  alt: PageKey
  /** object-position for the crop */
  pos?: string
  by: string
  licence: string
  licenceUrl: string
  page: string
}

const img = (f: string) => `/assets/img/${f}`

export const PHOTOS = {
  serverRows: {
    id: 'f26575836',
    src: img('photo-f26575836-1280.jpg'),
    srcset: `${img('photo-f26575836-500.jpg')} 500w, ${img('photo-f26575836-960.jpg')} 960w, ${img('photo-f26575836-1280.jpg')} 1280w, ${img('photo-f26575836.jpg')} 1920w`,
    width: 1920,
    height: 1272,
    alt: 'heroAlt',
    pos: '50% 50%',
    by: 'BalticServers.com',
    licence: 'CC BY-SA 3.0',
    licenceUrl: 'https://creativecommons.org/licenses/by-sa/3.0',
    page: 'https://commons.wikimedia.org/wiki/File:BalticServers_data_center.jpg',
  },
  serverRoom: {
    id: 'f203461974',
    src: img('photo-f203461974.jpg'),
    srcset: `${img('photo-f203461974-500.jpg')} 500w, ${img('photo-f203461974-960.jpg')} 960w, ${img('photo-f203461974.jpg')} 1280w`,
    width: 1280,
    height: 601,
    alt: 'altServerRoom',
    pos: '78% 50%',
    by: "Shawn O'Neil",
    licence: 'CC BY 2.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/2.0',
    page: 'https://commons.wikimedia.org/wiki/File:CGRB_server_room.jpg',
  },
  code: {
    id: 'f61807001',
    src: img('photo-f61807001.jpg'),
    srcset: `${img('photo-f61807001-500.jpg')} 500w, ${img('photo-f61807001-960.jpg')} 960w, ${img('photo-f61807001.jpg')} 1280w`,
    width: 1280,
    height: 853,
    alt: 'altSoftwareEngineering',
    pos: '40% 50%',
    by: 'Ilya Pavlov',
    licence: 'CC0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    page: 'https://commons.wikimedia.org/wiki/File:Colorful_lines_of_code_(Unsplash).jpg',
  },
  racks: {
    id: 'f134195982',
    src: img('photo-f134195982-1280.jpg'),
    srcset: `${img('photo-f134195982-500.jpg')} 500w, ${img('photo-f134195982-960.jpg')} 960w, ${img('photo-f134195982-1280.jpg')} 1280w`,
    width: 1280,
    height: 921,
    alt: 'altCybersecurity',
    pos: '55% 55%',
    by: 'NOIRLab/NSF/AURA/T. Slovinský',
    licence: 'CC BY 4.0',
    licenceUrl: 'https://creativecommons.org/licenses/by/4.0',
    page: 'https://commons.wikimedia.org/wiki/File:NOIRLab_HQ_Server_Racks_(6V6A0375-CC).jpg',
  },
} as const satisfies Record<string, Photo>

export type PhotoName = keyof typeof PHOTOS

/** Each service area's pictures: its card on the home page, and its own page's hero and service list. */
export const AREA_PHOTOS: Record<string, { card: PhotoName; hero: PhotoName; side: PhotoName }> = {
  cybersecurity: { card: 'serverRoom', hero: 'serverRoom', side: 'racks' },
  'software-engineering': { card: 'code', hero: 'code', side: 'serverRows' },
  'government-defence': { card: 'racks', hero: 'serverRows', side: 'racks' },
}
export const areaPhotos = (slug: string) => AREA_PHOTOS[slug] ?? AREA_PHOTOS.cybersecurity
