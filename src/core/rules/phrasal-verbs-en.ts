/**
 * Particle to verb forms. The list is fixed, so unlisted verbs keep a lowercase
 * particle when the particle is also a minor word in the active style.
 */
export const englishPhrasalVerbs: Record<string, string[]> = {
  up: [
    'set', 'sets', 'setting', 'back', 'backs', 'backed', 'backing', 'sign', 'signs', 'signed', 'signing',
    'start', 'starts', 'started', 'starting', 'clean', 'cleans', 'cleaned', 'cleaning', 'look', 'looks',
    'looked', 'looking', 'speed', 'speeds', 'speeding', 'scale', 'scales', 'scaled', 'scaling', 'wrap',
    'wraps', 'wrapped', 'wrapping', 'follow', 'follows', 'followed', 'following', 'spin', 'spins', 'spinning',
    'pick', 'picks', 'picked', 'picking', 'break', 'breaks', 'breaking', 'catch', 'catches', 'catching',
    'boot', 'boots', 'booted', 'booting', 'bring', 'brings', 'brought', 'bringing', 'build', 'builds', 'built',
    'building', 'end', 'ends', 'ended', 'ending', 'free', 'frees', 'freed', 'freeing', 'hook', 'hooks', 'hooked',
    'hooking', 'keep', 'keeps', 'kept', 'keeping', 'line', 'lines', 'lined', 'lining', 'mix', 'mixes', 'mixed',
    'mixing', 'open', 'opens', 'opened', 'opening', 'power', 'powers', 'powered', 'powering', 'ramp', 'ramps',
    'ramped', 'ramping', 'show', 'shows', 'showed', 'showing', 'split', 'splits', 'splitting', 'sum', 'sums',
    'summed', 'summing', 'tidy', 'tidies', 'tidied', 'tidying', 'warm', 'warms', 'warmed', 'warming',
  ],
  in: [
    'log', 'logged', 'logging', 'sign', 'signs', 'signed', 'signing', 'opt', 'opts', 'opted', 'opting', 'phase',
    'phases', 'phased', 'phasing', 'plug', 'plugs', 'plugged', 'plugging', 'zoom', 'zooms', 'zoomed', 'zooming',
    'fill', 'fills', 'filled', 'filling', 'lock', 'locks', 'locked', 'locking',
  ],
  on: ['get', 'gets', 'getting', 'turn', 'turns', 'turned', 'turning', 'carry', 'carries', 'carrying', 'log', 'logged'],
  off: [
    'turn', 'turns', 'turned', 'turning', 'switch', 'switches', 'switched', 'switching', 'log', 'logged', 'sign',
    'signs', 'signed', 'signing', 'cut', 'cuts', 'cutting', 'kick', 'kicks', 'kicked', 'kicking', 'shut', 'shuts',
    'shutting',
  ],
  by: ['get', 'gets', 'getting'],
  out: [
    'find', 'finds', 'finding', 'found', 'figure', 'figures', 'figured', 'figuring', 'work', 'works', 'worked',
    'working', 'check', 'checks', 'checked', 'checking', 'log', 'logs', 'logged', 'logging', 'sign', 'signs',
    'signed', 'signing', 'opt', 'opts', 'opted', 'opting', 'roll', 'rolls', 'rolled', 'rolling', 'phase',
    'phases', 'phased', 'phasing', 'carry', 'carries', 'carried', 'carrying', 'point', 'points', 'pointed',
    'pointing', 'print', 'prints', 'printed', 'printing', 'fill', 'fills', 'filled', 'filling', 'try', 'tries',
    'tried', 'trying', 'sort', 'sorts', 'sorted', 'sorting', 'run', 'runs', 'ran', 'running', 'time', 'times',
    'timed', 'timing', 'break', 'breaks', 'broke', 'breaking', 'scale', 'scales', 'scaled', 'scaling', 'turn',
    'turns', 'turned', 'turning', 'go', 'goes', 'went', 'going',
    'lay', 'lays', 'laid', 'laying', 'leave', 'leaves', 'left', 'leaving', 'map', 'maps', 'mapped', 'mapping',
    'rule', 'rules', 'ruled', 'ruling', 'swap', 'swaps', 'swapped', 'swapping',
  ],
  over: ['take', 'takes', 'taking', 'took', 'hand', 'hands', 'handed', 'handing', 'fail', 'fails', 'failed', 'failing', 'start', 'starts', 'started', 'starting'],
  through: ['follow', 'follows', 'followed', 'following'],
};

/** Pronouns that can separate a verb from its particle, as in "Set It Up". */
export const englishParticleObjects: string[] = ['it', 'them', 'him', 'her', 'me', 'us', 'you', 'this', 'that', 'these', 'those'];

/**
 * Pairs that are not matched across a pronoun, because the second word is then
 * usually a preposition: "Log It in the Database", "Get It by Friday".
 */
export const englishInseparableParticles: Record<string, string[]> = {
  in: ['log', 'logged', 'logging', 'sign', 'signs', 'signed', 'signing', 'opt', 'opts', 'opted', 'opting', 'fill', 'fills', 'filled', 'filling', 'lock', 'locks', 'locked', 'locking'],
  on: ['get', 'gets', 'getting', 'log', 'logged'],
  by: ['get', 'gets', 'getting'],
};
