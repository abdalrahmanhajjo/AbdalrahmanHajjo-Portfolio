/**
 * Every icon the site can render — public sections and the owner's picker both.
 *
 * There used to be two catalogs: this curated one for public sections, and a
 * ~100-icon `iconMap.js` behind the edit-mode picker. Two lists meant the
 * picker offered ~55 icons that public sections could not resolve, so the owner
 * could choose one, see it in the popover, and ship a blank space to visitors.
 *
 * They are one list now. `react-icons/fa` is a single 1.4 MB module, so the
 * union of icons imported anywhere in the graph lands in one chunk the entry
 * depends on — a second catalog cost ~18 kB gzipped on every first visit and no
 * amount of lazy-loading split it out. One list is both correct and free.
 *
 * To offer a new icon: import it here and add it to the map below. Keep in sync
 * with the icon names used in src/data/fallback.js and the seed.
 */
import {
  FaBug, FaChartLine, FaCheckCircle, FaCloud, FaEnvelope, FaExchangeAlt,
  FaFigma, FaGitAlt, FaGithub, FaGlobe, FaLink, FaLinkedin,
  FaLinkedinIn, FaLock, FaMagic, FaMapMarkerAlt, FaNodeJs,
  FaPalette, FaPaperPlane, FaPenNib, FaPhone, FaPhp, FaPython, FaReact,
  FaRocket, FaServer, FaShieldAlt, FaTools, FaUserTie, FaWordpress,
  FaCode, FaEye, FaHtml5, FaProjectDiagram, FaRobot, FaUserCheck, FaUsers, FaWhatsapp,
} from 'react-icons/fa';
import {
  SiAuth0, SiDocker, SiExpress, SiFramer, SiGithubactions, SiJavascript,
  SiJest, SiJsonwebtokens, SiMongodb, SiMysql, SiNestjs, SiNextdotjs,
  SiPostgresql, SiRedux, SiShadcnui, SiSqlite, SiStripe, SiSupabase,
  SiTailwindcss, SiTypescript, SiVercel, SiVite, SiVitest, SiVuedotjs, SiZod,
  SiClaude, SiGooglegemini, SiOllama, SiRender,
} from 'react-icons/si';
import {
  FiAward, FiClock, FiLayers, FiUsers, FiZap,
} from 'react-icons/fi';

const publicIcons = {
  FaBug, FaChartLine, FaCheckCircle, FaCloud, FaEnvelope,
  FaExchangeAlt, FaFigma, FaGitAlt, FaGithub, FaGlobe,
  FaLink, FaLinkedin, FaLinkedinIn, FaLock,
  FaMagic, FaMapMarkerAlt, FaNodeJs, FaPalette,
  FaPaperPlane, FaPenNib, FaPhone, FaPhp, FaPython,
  FaReact, FaRocket, FaServer, FaShieldAlt, FaTools,
  FaUserTie, FaWordpress,
  FaCode, FaEye, FaHtml5, FaProjectDiagram, FaRobot,
  FaUserCheck, FaUsers, FaWhatsapp,
  FiAward, FiClock, FiLayers, FiUsers, FiZap,
  SiAuth0, SiDocker, SiExpress, SiFramer, SiGithubactions,
  SiJavascript, SiJest, SiJsonwebtokens, SiMongodb, SiMysql,
  SiNestjs, SiNextdotjs, SiPostgresql, SiRedux, SiShadcnui,
  SiSqlite, SiStripe, SiSupabase, SiTailwindcss, SiTypescript,
  SiVercel, SiVite, SiVitest, SiVuedotjs, SiZod,
  SiClaude, SiGooglegemini, SiOllama, SiRender,
};

/**
 * Names offered by the owner's icon picker, sorted for a stable grid.
 *
 * Same list as the map above by design: the picker must not offer an icon the
 * public sections cannot resolve, or the owner picks something that renders as
 * a blank space for everyone else.
 */
export const ICON_NAMES = Object.keys(publicIcons).sort();

export default publicIcons;
