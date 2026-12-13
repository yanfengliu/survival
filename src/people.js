const jackets = ['c54e42', 'f0ac37', '437cb2', '2c997a', 'e68c44', 'db584c', '5677bc', 'e7bd5d'];
const hair = ['693320', 'a04a25', '422827', '512d27', 'c37735', '44261a', '2d2526', 'a74828'];
const skin = ['ebaa76', 'b7714a', 'f4b981', '965533', 'c48854', 'f2a678', 'e18e4d', 'ffa974'];

// Local +z is forward. The hands move together when carrying a delivery.
export function person(m, shadow, v, t, index) {
  const i = index % 8,
    shirt = jackets[i],
    hue = skin[i],
    locks = hair[i];
  const stride = v.moving ? Math.sin(t * 11.8 + i) : 0;
  const working = !v.moving && v.task !== 'roam';
  const lift = working ? 0.5 + 0.5 * Math.sin(t * 5.3 + i) : 0;
  const dress = i % 3 === 0;
  const pants = dress ? '873c40' : '354257';
  const y = Math.abs(stride) * 0.045 + 0.013 * Math.sin(t * 3 + i) - 0.053 * lift;
  m.group(
    v.x,
    0,
    v.z,
    v.angle,
    () => {
      for (const side of [-1, 1]) {
        const dx = side * 0.093,
          dz = stride * side * 0.163,
          dy = Math.max(0, -side * stride) * 0.054;
        m.beam([dx, 0.365 + y, 0], [dx, 0.103 + dy, dz], 0.118, pants);
        m.box(dx, 0.091 + dy, dz + 0.032, 0.143, 0.139, 0.184, '522f28');
        const hand = v.carry
          ? [side * 0.206, 0.486 + y, 0.326]
          : [side * 0.236, 0.351 + y + lift * 0.26, 0.042 - dz + lift * 0.145];
        const elbow = [side * 0.214, 0.561 + y, 0.02 + (hand[2] - 0.02) * 0.51];
        m.beam([side * 0.149, y + 0.68, 0], elbow, 0.145, shirt);
        m.beam(elbow, hand, 0.107, hue);
        m.gem(...hand, 0.073, 0.078, 0.073, hue, 5);
      }
      m.cylinder(0, 0.244 + y, 0, dress ? 0.273 : 0.187, 0.157, 0.224, pants, 8);
      m.cylinder(0, 0.414 + y, 0, 0.174, 0.213, 0.286, shirt, 8);
      m.cylinder(0, 0.649 + y, 0, 0.219, 0.121, 0.085, 'ffde9d', 8);
      const head = 0.908 + y;
      m.gem(0, head, 0.028, 0.215, 0.246, 0.213, hue, 8);
      m.gem(0, head + 0.097, -0.035, 0.247, 0.206, 0.244, locks, 7, i);
      if (dress) m.gem(0, head + 0.164, -0.217, 0.146, 0.151, 0.136, locks, 7);
      for (const side of [-1, 1]) {
        m.gem(side * 0.192, head, 0, 0.058, 0.067, 0.058, hue, 5);
        m.box(side * 0.084, head + 0.016, 0.221, 0.029, 0.054, 0.015, '38241c');
      }
      m.gem(0, head - 0.016, 0.232, 0.049, 0.046, 0.054, hue, 5);
      if (i === 1 || i === 2 || i === 7) {
        m.cylinder(0, head + 0.125, 0, 0.349, 0.337, 0.052, 'f7be54', 11);
        m.cylinder(0, head + 0.17, 0, 0.225, 0.168, 0.176, 'f6c55c', 10);
        m.cylinder(0, head + 0.183, 0, 0.233, 0.214, 0.059, 'bc4b29', 10);
      } else if (i === 4 || i === 6) {
        m.cylinder(0, head + 0.117, -0.015, 0.25, 0.203, 0.098, shirt, 9);
        m.gem(0, head + 0.204, -0.062, 0.216, 0.108, 0.218, shirt, 7);
      }
      if (v.carry) {
        m.box(0, 0.524 + y, 0.37, 0.474, 0.234, 0.362, 'aa6234');
        m.box(0, 0.642 + y, 0.37, 0.493, 0.056, 0.375, 'da9c5c');
        for (let a = -1; a <= 1; a++)
          m.gem(
            0.139 * a,
            0.7 + y,
            0.37,
            0.096,
            0.104,
            0.126,
            v.carry === 'food' ? 'ed5831' : v.carry === 'stone' ? 'a1a6a8' : 'd78c42',
            5,
          );
      }
    },
    0.891 + 0.045 * (i % 3),
  );
  shadow.disk(v.x, 0.025, v.z, 0.413, 0.361, '382621', 0.57, 0);
  shadow.disk(v.x + 0.311, 0.022, v.z - 0.187, 0.504, 0.297, '38442a', 0.35, 0.23, 10);
}
