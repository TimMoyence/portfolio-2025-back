import { writeFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';

const [destination] = process.argv.slice(2);

const moisDecale = (decalage: number): string => {
  const jour = new Date();
  jour.setUTCDate(1);
  jour.setUTCMonth(jour.getUTCMonth() - decalage);
  return jour.toISOString().slice(0, 7);
};

for (const decalage of [0, 1]) {
  const url = `https://download.db-ip.com/free/dbip-city-lite-${moisDecale(decalage)}.mmdb.gz`;
  const reponse = await fetch(url);
  if (reponse.ok) {
    await writeFile(
      destination,
      gunzipSync(Buffer.from(await reponse.arrayBuffer())),
    );
    console.log(`Base de villes : ${url}`);
    process.exit(0);
  }
}
throw new Error('Base DB-IP City Lite introuvable ce mois-ci et le précédent');
