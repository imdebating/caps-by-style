/**
 * Terms with fixed casing. Terms that are also ordinary English words when
 * lowercased (REST, IT, US, RAM, ID) are omitted on purpose, because matching is
 * case-insensitive and would corrupt normal prose.
 */
export const BUILT_IN_TERMS: readonly string[] = [
  // Languages, formats, and data
  'JavaScript', 'TypeScript', 'CoffeeScript', 'HTML', 'CSS', 'SCSS', 'JSX', 'TSX', 'JSON', 'JSONC',
  'YAML', 'TOML', 'XML', 'CSV', 'TSV', 'PDF', 'SVG', 'PNG', 'JPEG', 'GIF', 'SQL', 'NoSQL', 'GraphQL',
  'PHP', 'C++', 'C#', 'F#', '.NET', 'ASP.NET', 'AsciiDoc', 'reStructuredText', 'UTF-8', 'ASCII',
  // Runtimes, frameworks, and libraries
  'Node.js', 'Next.js', 'Nuxt.js', 'Vue.js', 'Express.js', 'Three.js', 'D3.js', 'jQuery', 'FastAPI',
  'PyTorch', 'TensorFlow', 'NumPy', 'SciPy', 'OpenCV', 'WebAssembly', 'WebSocket', 'WebSockets',
  'WebGL', 'WebRTC', 'esbuild', 'webpack', 'gRPC', 'tRPC',
  // Databases
  'PostgreSQL', 'MySQL', 'SQLite', 'MongoDB', 'MariaDB', 'DynamoDB', 'CouchDB', 'InfluxDB',
  // Command-line tools and infrastructure
  'npm', 'npx', 'pnpm', 'kubectl', 'kubeadm', 'kubelet', 'kubeconfig', 'etcd', 'containerd', 'systemd',
  'nginx', 'sudo', 'grep', 'jq', 'localhost', 'stdin', 'stdout', 'stderr', 'eBPF', 'pfSense', 'PowerShell',
  // Products and platforms
  'VS Code', 'GitHub', 'GitLab', 'macOS', 'iOS', 'iPadOS', 'watchOS', 'tvOS', 'visionOS', 'iPhone', 'iPad',
  'iCloud', 'YouTube', 'LinkedIn', 'WordPress', 'IntelliJ', 'OpenAI', 'ChatGPT', 'eBay', 'AWS', 'GCP',
  // Acronyms and initialisms
  'API', 'APIs', 'CLI', 'SDK', 'SDKs', 'IDE', 'IDEs', 'UI', 'UX', 'URL', 'URLs', 'URI', 'URIs', 'UUID',
  'HTTP', 'HTTPS', 'DNS', 'DHCP', 'TCP', 'UDP', 'TCP/IP', 'IP', 'IPv4', 'IPv6', 'VPN', 'SSH', 'SSL', 'TLS',
  'JWT', 'OAuth', 'OAuth2', 'OpenID', 'CORS', 'CSRF', 'XSS', 'CPU', 'CPUs', 'GPU', 'GPUs', 'SSD', 'USB',
  'VM', 'VMs', 'AI', 'LLM', 'LLMs', 'ORM', 'CRUD', 'CI/CD', 'I/O', 'DevOps', 'SaaS', 'PaaS', 'IaaS', 'IoT',
  'RESTful', 'README', 'FAQ', 'FAQs', 'IEEE', 'ISO', 'UTC', 'NASA', 'PhD', 'Wi-Fi', 'MLA', 'APA',
];

/** Later lists take precedence when two entries differ only by casing. */
export function mergeIgnoreTerms(...lists: readonly (readonly string[])[]): string[] {
  return [...new Set(lists.flat().map((term) => term.trim()).filter((term) => term.length > 0))];
}
