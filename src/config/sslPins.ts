// SSL public-key pinning config for api.kalanabhalogistics.com. Pins are
// SHA-256 hashes of the certificate's Subject Public Key Info, computed
// directly against the live server:
//   openssl s_client -connect api.kalanabhalogistics.com:443 \
//     -servername api.kalanabhalogistics.com </dev/null 2>/dev/null \
//     | openssl x509 -pubkey -noout | openssl pkey -pubin -outform der \
//     | openssl dgst -sha256 -binary | openssl enc -base64
//
// Three pins, from most to least specific:
//   1. LEAF — the current cert itself. Rotates every ~60-90 days via
//      certbot's auto-renewal cron on the server, so this pin alone would
//      self-DoS the app on the next renewal.
//   2. INTERMEDIATE — Let's Encrypt's issuing CA (currently "YR1"). Survives
//      leaf rotation; this is the real backup pin that keeps the app working
//      across routine renewals without an app update.
//   3. ROOT — ISRG's root CA. One more level of backup in case Let's
//      Encrypt ever rotates its intermediate (rare, but has happened
//      historically during CA transitions).
//
// `expirationDate` is a hard failsafe: if nobody re-pins before this date,
// pinning validation is automatically disabled rather than silently
// bricking every user's app. Set comfortably inside a Let's Encrypt
// renewal cycle so a routine leaf rotation never trips it on its own —
// only a genuine CA/infra change would. Re-verify and push this date (and
// the pins, if they changed) forward periodically.
export const SSL_PIN_DOMAIN = 'api.kalanabhalogistics.com';

export const SSL_PINS = [
  'kPH7L7ajIzePbsGYabKKhl3xfCuE5Rb2EqV5otacY0E=', // leaf (2026-12-15)
  'LoMHBotttiDko50Gi13uXW71eIy7LAttI+rYT8wXF4w=', // intermediate (Let's Encrypt YR1)
  'fk6IOKit1ild5647BH06ujSIq5XbCgqlbYl6ANhhi88=', // root (ISRG)
];

export const SSL_PIN_EXPIRATION_DATE = '2027-02-15';
