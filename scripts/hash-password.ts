/**
 * Génère le hash du mot de passe à placer dans AUTH_PASSWORD_HASH.
 *   npm run hash-password -- "mon mot de passe"
 */
import { hashPassword } from "../src/lib/password";

const pwd = process.argv[2];
if (!pwd || pwd.length < 10) {
  console.error("Usage : npm run hash-password -- \"mot de passe (10 caractères minimum)\"");
  process.exit(1);
}
hashPassword(pwd).then((h) => console.log(h));
