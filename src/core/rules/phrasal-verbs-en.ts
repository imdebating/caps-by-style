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
  ],
  in: [
    'log', 'logged', 'logging', 'sign', 'signs', 'signed', 'signing', 'opt', 'opts', 'opted', 'opting', 'phase',
    'phases', 'phased', 'phasing', 'plug', 'plugs', 'plugged', 'plugging', 'zoom', 'zooms', 'zoomed', 'zooming',
  ],
  on: ['get', 'gets', 'getting', 'turn', 'turns', 'turned', 'turning', 'carry', 'carries', 'carrying', 'log', 'logged'],
  off: ['turn', 'turns', 'turned', 'turning', 'switch', 'switches', 'switched', 'switching', 'log', 'logged', 'sign', 'signs', 'signed', 'signing'],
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
  ],
  over: ['take', 'takes', 'taking', 'took', 'hand', 'hands', 'handed', 'handing'],
  through: ['follow', 'follows', 'followed', 'following'],
};

/** Pronouns that can separate a verb from its particle, as in "Set It Up". */
export const englishParticleObjects: string[] = ['it', 'them', 'him', 'her', 'me', 'us', 'you', 'this', 'that', 'these', 'those'];

/**
 * Pairs that are not matched across a pronoun, because the second word is then
 * usually a preposition: "Log It in the Database", "Get It by Friday".
 */
export const englishInseparableParticles: Record<string, string[]> = {
  in: ['log', 'logged', 'logging', 'sign', 'signs', 'signed', 'signing', 'opt', 'opts', 'opted', 'opting'],
  on: ['get', 'gets', 'getting', 'log', 'logged'],
  by: ['get', 'gets', 'getting'],
};
