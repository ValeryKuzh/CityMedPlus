/** Те же ограничения, что в Content API. */
export const CONTACTS_LIMITS = {
    locations: 10,
    phonesPerLocation: 6,
    landmarks: 10,
    socials: 10,
    locationIdPattern: /^[a-z0-9-]{1,32}$/,
} as const;
