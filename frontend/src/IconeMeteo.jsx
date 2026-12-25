import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSnow,
  CloudSun,
  Moon,
  Sun,
} from "lucide-react";

// Le back envoie un nom d'icône ("soleil", "pluie"...), le front choisit le dessin.
const ICONES_JOUR = {
  soleil: Sun,
  "peu-nuageux": CloudSun,
  nuageux: Cloud,
  brouillard: CloudFog,
  bruine: CloudDrizzle,
  pluie: CloudRain,
  neige: CloudSnow,
  orage: CloudLightning,
};

const ICONES_NUIT = { soleil: Moon, "peu-nuageux": CloudMoon };

export default function IconeMeteo({ icone, nuit = false, ...props }) {
  const Icone = (nuit && ICONES_NUIT[icone]) || ICONES_JOUR[icone] || Cloud;
  return <Icone strokeWidth={1.5} {...props} />;
}
