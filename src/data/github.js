import { LEGACY_PROJECTS } from './legacyProjects';

export const GITHUB_USERNAME = 'sulaiman-nsl-founder';
export const FEATURED_TOPIC = 'portfolio-featured';
const HIDDEN_PROJECTS = new Set([
  '3d-printed-line-follower-robot',
  'esp32-freertos-multitasking',
  'esp32-s3-ai-iot-experiments',
]);
export const FALLBACK_IMAGE = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 600"%3E%3Crect width="900" height="600" fill="%23171717"/%3E%3Cpath d="M80 460h740M220 460V180h460v280M300 180v-70h300v70M390 250h120v90H390z" fill="none" stroke="%23fff" stroke-width="4"/%3E%3Ctext x="80" y="530" fill="%23fff" font-family="Arial" font-size="24" letter-spacing="4"%3EENGINEERING PROJECT%3C/text%3E%3C/svg%3E';

const knownProjectFallbacks = {
  'wearos-gesture-controller': {
    id: 'wearos-gesture-controller',
    slug: 'wearos-gesture-controller',
    title: 'WearOS Gesture Controller',
    description: 'An end-to-end machine-learning pipeline that turns Wear OS wrist gestures into Windows desktop automation.',
    topics: ['embedded-systems', 'machine-learning', 'wearos', 'iot'],
    categories: ['Embedded Systems', 'Machine Learning', 'Wearos'],
    technologies: ['Embedded Systems', 'Machine Learning', 'Wearos', 'Iot'],
    year: 2026,
    status: 'Active development',
    featured: false,
    updatedAt: '2026-01-01T00:00:00.000Z',
    githubUrl: 'https://github.com/sulaiman-nsl-founder/wearos-gesture-controller',
    linkedinUrl: undefined,
    hasImage: true,
    heroImage: 'https://raw.githubusercontent.com/sulaiman-nsl-founder/wearos-gesture-controller/main/demonstration/hand_gestures_hero.png',
    gallery: ['https://raw.githubusercontent.com/sulaiman-nsl-founder/wearos-gesture-controller/main/demonstration/hand_gestures_hero.png'],
    readme: '',
    sections: [
      { heading: 'Overview', body: 'An end-to-end Machine Learning pipeline that bridges Wear OS smartwatch kinematics to Windows desktop automation. Live accelerometer data is processed into machine-learning-ready tensors and classified with a lightweight TensorFlow Lite 1D convolutional neural network.' },
      { heading: 'Features', body: '- Data acquisition engine for labeled accelerometer telemetry\n- Automated preprocessing and TensorFlow Lite training pipeline\n- Live OS control with gesture-to-keyboard mappings' },
      { heading: 'Live controller', body: 'Flip toggles virtual desktops, while Fist minimizes all windows and shows the desktop.' },
    ],
  },
};

const imagePattern = /\.(jpe?g|png|webp|gif)$/i;

export function readableTopic(topic) {
  return topic.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function decodeBase64(value) {
  try {
    return atob(value.replace(/\n/g, ''));
  } catch {
    return '';
  }
}

function parseReadme(readme) {
  if (!readme) return [];
  return readme
    .split(/^##?\s+/m)
    .map((section) => {
      const [heading, ...body] = section.split('\n');
      return { heading: heading?.replace(/[#*_]/g, '').trim(), body: body.join('\n').trim() };
    })
    .filter((section) => section.heading && section.body)
    .slice(0, 12);
}

function hasPortfolioMarker(readme) {
  return /\\?<!--\s*portfolio:\s*true\s*-->|(?:^|\n)\\?portfolio:\s*true(?:\n|$)/i.test(readme);
}

function hasHomeMarker(readme) {
  return /\\?<!--\s*portfolio:\s*home\s*-->|(?:^|\n)\\?portfolio:\s*home(?:\n|$)/i.test(readme);
}

function resolveReadmeImage(image, repo) {
  const githubBlob = image.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)$/i);
  if (githubBlob) {
    return `https://raw.githubusercontent.com/${githubBlob[1]}/${githubBlob[2]}/${githubBlob[3]}/${githubBlob[4]}`;
  }
  if (/^https?:\/\//i.test(image)) return image;
  const cleanImage = image.replace(/^\.\//, '');
  return `https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repo.name}/${repo.default_branch}/${cleanImage}`;
}

function readmeImages(readme, repo) {
  const matches = [...readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+[^)]*)?\)/g)];
  return matches.map((match) => match[1]).filter(Boolean).map((image) => resolveReadmeImage(image, repo));
}

async function githubJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!response.ok) {
    const error = new Error(`GitHub request failed: ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

async function fetchReadme(repo) {
  try {
    const response = await fetch(`https://raw.githubusercontent.com/${GITHUB_USERNAME}/${repo.name}/${repo.default_branch}/README.md`);
    return response.ok ? response.text() : '';
  } catch {
    return '';
  }
}

async function fetchPortfolio(repo) {
  try {
    const contents = await githubJson(`https://api.github.com/repos/${GITHUB_USERNAME}/${repo.name}/contents/portfolio`);
    return {
      exists: Array.isArray(contents),
      images: Array.isArray(contents)
        ? contents.filter((item) => item.type === 'file' && imagePattern.test(item.name)).map((item) => item.download_url).filter(Boolean)
        : [],
    };
  } catch {
    return { exists: false, images: [] };
  }
}

function mergeLegacyProjects(projects) {
  const merged = new Map(LEGACY_PROJECTS.filter((project) => !HIDDEN_PROJECTS.has(project.slug)).map((project) => [project.slug, project]));
  projects.filter((project) => !HIDDEN_PROJECTS.has(project.slug)).forEach((project) => merged.set(project.slug, project));
  return [...merged.values()].sort((a, b) => new Date(a.createdAt || a.updatedAt) - new Date(b.createdAt || b.updatedAt));
}

function normalizeRepository(repo, readme, gallery) {
  const topics = Array.isArray(repo.topics) ? repo.topics : [];
  const heroImage = gallery.find((image) => /hero\.(jpe?g|png|webp|gif)$/i.test(image)) || gallery[0] || FALLBACK_IMAGE;
  const linkedinUrl = /^https?:\/\/(www\.)?linkedin\.com\//i.test(repo.homepage || '') ? repo.homepage : undefined;
  return {
    id: repo.id,
    slug: repo.name.toLowerCase(),
    title: repo.name.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()),
    description: repo.description || 'A hardware and product development project.',
    topics: topics.filter((topic) => topic !== FEATURED_TOPIC),
    categories: topics.filter((topic) => topic !== FEATURED_TOPIC).slice(0, 3).map(readableTopic),
    technologies: topics.filter((topic) => topic !== FEATURED_TOPIC).map(readableTopic),
    year: repo.created_at ? new Date(repo.created_at).getFullYear() : undefined,
    status: repo.archived ? 'Archived' : 'Active development',
    featured: topics.includes(FEATURED_TOPIC) || repo.name === 'wearos-gesture-controller',
    homeFeatured: hasHomeMarker(readme) || topics.includes(FEATURED_TOPIC) || repo.name === 'wearos-gesture-controller',
    createdAt: repo.created_at,
    updatedAt: repo.updated_at,
    githubUrl: repo.html_url,
    primaryUrl: repo.html_url,
    primaryLabel: 'View on GitHub',
    linkedinUrl,
    hasImage: gallery.length > 0,
    heroImage,
    gallery: gallery.length ? gallery : [heroImage],
    readme,
    sections: parseReadme(readme),
  };
}

export async function discoverProjects() {
  let repositories;
  try {
    repositories = await githubJson(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`);
  } catch (error) {
    if (error.status === 403 || error.status === 429) return mergeLegacyProjects(Object.values(knownProjectFallbacks));
    throw error;
  }
  if (!Array.isArray(repositories)) return [];
  const publicRepos = repositories.filter((repo) => !repo.fork && !repo.archived && !HIDDEN_PROJECTS.has(repo.name.toLowerCase()) && !['portfolio', 'smart-bird-bowl-with-camera'].includes(repo.name.toLowerCase()));
  const projects = await Promise.all(publicRepos.map(async (repo) => {
    const [readme, portfolio] = await Promise.all([fetchReadme(repo), fetchPortfolio(repo)]);
    if (!portfolio.exists && !hasPortfolioMarker(readme)) return knownProjectFallbacks[repo.name] || null;
    const images = portfolio.exists ? portfolio.images : readmeImages(readme, repo);
    return normalizeRepository(repo, readme, images);
  }));
  return mergeLegacyProjects(projects.filter(Boolean));
}
