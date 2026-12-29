varying vec2 geo;
varying vec3 vSurface;
varying vec3 vNormal;
varying vec3 vEye;

uniform vec3 sun;
uniform float daylight;
uniform float zoom;
uniform float drift;
uniform sampler2D world, worldNight, clouds;
uniform sampler2D spain, spainNight;
uniform sampler2D islands, islandsNight;
uniform sampler2D palma, palmaNight;
uniform sampler2D tenerife, laguna, barcelona;
uniform float degrees;
uniform vec3 studyReady;
uniform vec3 ready;

float border(vec2 uv) {
  vec2 edge = min(uv, 1.0 - uv);
  return smoothstep(0.0, .08, min(edge.x, edge.y));
}

float noise(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

// Orthophotos with a coastal mask. Reuse the surrounding ocean and the
// regional night-light measurements while zooming into individual cities.
void campusMap(sampler2D source, vec2 uv, float readyLevel, inout vec3 day, inout float water, inout float light) {
  float blend = border(uv) * readyLevel;
  if (blend <= 0.) return;
  vec4 photo = texture2D(source, uv, -.32);
  vec3 terrain = clamp((photo.rgb - .36) * 1.29 + .34, 0., 1.);
  terrain *= vec3(1., 1.08, 1.09);
  // Keep the continuous bathymetry in the wide view. Only replace coastal
  // water at street scale where the regional raster would look pixelated.
  float nearCoast = 1. - smoothstep(.38, 1.25, degrees);
  vec3 sea = mix(day, vec3(.024,.135,.235) + .13 * day, nearCoast);
  day = mix(day, mix(sea, terrain, photo.a), blend);
  water = mix(water, 1. - photo.a, blend);
  // Soften the edges of the individual lights and keep them off the surf.
  vec2 block = uv * vec2(1500., 960.);
  float city = noise(floor(block));
  vec2 offset = fract(block) - .5;
  float lamp = 1. - smoothstep(.05, .43, dot(offset, offset));
  float windows = smoothstep(.36, .65, photo.g) * smoothstep(.84, .99, city) * lamp;
  float inland = smoothstep(.62, 1., photo.a) * (1. - smoothstep(.04, .15, photo.b - photo.r));
  light = mix(light, (.10 * light + windows * .62) * inland, blend * max(photo.a, nearCoast));
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 eye = normalize(vEye);
  float facing = clamp(dot(n, eye), 0.0, 1.0);
  float horizon = 1.0 - facing;
  float orbit = 1.0 - smoothstep(.08, .9, zoom);
  vec2 vMap = geo / vec2(360., 180.) + .5;
  // A small mip bias keeps fine relief visible between levels during the zoom.
  vec3 albedo = texture2D(world, vMap, -.28).rgb;
  float light = texture2D(worldNight, vMap).r;
  vec2 iberia = (geo - vec2(-28., 18.)) / vec2(42., 36.);
  vec2 canaries = (geo - vec2(-21.5, 24.5)) / vec2(11., 8.);
  vec2 island = (geo - vec2(-18.2, 28.35)) / vec2(.7, .6);
  float region = smoothstep(.1, .7, zoom) * border(iberia) * ready.x;
  float coast = smoothstep(1.05, 1.8, zoom) * border(canaries) * ready.y;
  float closeup = smoothstep(2.12, 2.85, zoom) * ready.z * (1. - smoothstep(3., 9., degrees));
  if (region > 0.) {
    albedo = mix(albedo, texture2D(spain, iberia, -.32).rgb, region);
    light = mix(light, texture2D(spainNight, iberia).r, region);
  }
  if (coast > 0.) {
    albedo = mix(albedo, texture2D(islands, canaries, -.32).rgb, coast);
    light = mix(light, texture2D(islandsNight, canaries).r, coast);
  }

  // Cool ocean scattering. Keep deep water dark but preserve the shelf and ridges.
  float water = smoothstep(.015, .116, albedo.b - albedo.r);
  vec3 ocean = vec3(.022, .115, .218) + albedo * vec3(.39, .79, .84);
  vec3 land = albedo * vec3(1.04, 1.08, 1.05);
  vec3 day = mix(land, ocean, water);
  if (closeup > 0.) {
    vec3 detail = texture2D(palma, island, -.32).rgb;
    float sea = smoothstep(.0, .085, detail.b - detail.r);
    vec2 seaUV = geo * vec2(.076, .16) + vec2(1.79, -4.26);
    float ripples = texture2D(clouds, seaUV).r * .62 + texture2D(clouds, seaUV * 5.).r * .19;
    detail += sea * vec3(.035, .085, .115) * (ripples + .21);
    // Only replace the sea in the vicinity of La Palma, not the other islands.
    float local = 1.0 - smoothstep(.34, .68, length(geo - vec2(-17.846, 28.65)));
    day = mix(day, detail, closeup * local);
    water = mix(water, sea, closeup * local);
    float lights = texture2D(palmaNight, island).r;
    float city = noise(floor(island * 560.0));
    float specks = smoothstep(.75, 1., city) * 2.5;
    light = mix(light, lights * (.45 + specks) * (1.0 - sea * .93), closeup * border(island));
  }

  if (zoom > 4.) {
    campusMap(tenerife, (geo - vec2(-16.98, 27.88)) / vec2(1.12,.90), studyReady.x, day, water, light);
    campusMap(laguna, (geo - vec2(-16.56, 28.32)) / vec2(.52,.32), studyReady.y * (1. - smoothstep(.35,1.3,degrees)), day, water, light);
    campusMap(barcelona, (geo - vec2(1.99, 41.28)) / vec2(.41,.24), studyReady.z * (1. - smoothstep(.33,1.,degrees)), day, water, light);
  }
  // Keep the globe's geographic terminator, then transition to local solar
  // times as the archipelago fills the view.
  float solar = dot(normalize(vSurface), sun);
  float regional = smoothstep(1.35, 2., zoom) * (1. - smoothstep(3., 10., distance(geo, vec2(-17.,28.5))));
  float noon = mix(smoothstep(-.105, .085, solar), daylight, regional);
  float twilight = 4. * noon * (1. - noon);
  float key = dot(n, normalize(vec3(-.72, .68, .47)));
  float lambert = mix(.87 + .16 * max(solar, 0.), .52 + .74 * key, orbit);
  vec3 lit = day * clamp(lambert, .08, 1.12);
  float glint = pow(max(dot(reflect(normalize(vec3(.64, -.58, -.52)), n), eye), .0), 18.);
  lit += vec3(.37, .44, .50) * glint * water * orbit;

  // Keep the wind continuous as the two layers fade into regional wisps.
  float wind = drift * .00058;
  vec2 cloudUV = vMap - vec2(wind * 1.15, 0.);
  cloudUV.x -= orbit * .0028 * sin(geo.y * .17 + drift * .16);
  float cover = texture2D(clouds, cloudUV).r;
  float shadow = texture2D(clouds, cloudUV + vec2(-.0006, .0009)).r;
  float high = smoothstep(.00, .87, cover);
  float cirrus = texture2D(clouds, vMap + vec2(.37 - wind * 1.85, .01 * sin(drift * .076))).r;
  high += (1. - high) * .32 * smoothstep(.18,.85,cirrus) * orbit;
  // Keep the cloud texture's polar caps outside of each regional window.
  vec2 band = vec2(.018, .026) * (geo - vec2(-16., 28.));
  float wisps = texture2D(clouds, band + vec2(.252 + wind, .378)).r;
  float lowCloud = texture2D(clouds, geo * vec2(.19, .38) + vec2(3.82 + wind, -10.38)).r;
  float deck = mix(high, .58 * smoothstep(.30, 1., wisps), smoothstep(.48, 1.64, zoom));
  float localCloud = smoothstep(.26, .96, lowCloud) * .43 * smoothstep(.19, .39, length(island - .5));
  deck = mix(deck, localCloud, closeup);
  deck *= 1. - .9 * smoothstep(4.1, 5., zoom) * (1. - smoothstep(8.35, 9., zoom));
  lit *= 1. - .32 * shadow * (1. - smoothstep(.15, 1.1, zoom));
  lit = mix(lit, vec3(.99, .998, 1.) * clamp(lambert + .1, .28, 1.09), deck * .97);

  vec3 night = vec3(.009, .021, .055) + day * vec3(.19, .29, .41);
  night += deck * (vec3(.08, .115, .168) + orbit * vec3(.038,.05,.058));
  float lamps = max(0., light) * (1. - .56 * deck);
  night += vec3(1.26, .66, .235) * pow(lamps, .78) + vec3(.22, .39, .54) * lamps * lamps;
  vec3 color = mix(night, lit, noon);
  // Preserve the island relief under the two landmarks, even at night.
  float map = smoothstep(3.2, 4., zoom) * (1. - smoothstep(9., 10., zoom));
  color += day * vec3(.12, .17, .24) * (1. - noon) * (1. - water) * map;
  color *= 1. - .32 * water * map;
  vec3 warmth = mix(vec3(.26, .105, .028), vec3(.33, .093, .057), smoothstep(.0, .6, sun.z));
  color += warmth * twilight * (.24 + .5 * deck + .42 * (1. - water));

  // Thin atmosphere on the visible disk and a brighter blue scattering rim.
  float scatter = .18 + .82 * smoothstep(-.55, .72, key);
  color += orbit * scatter * (
    vec3(.05, .24, .54) * pow(horizon, 1.8)
    + vec3(.21, .5, .76) * pow(horizon, 5.)
    + vec3(.76, .86, 1.) * pow(horizon, 15.)
  );
  color += vec3(.012, .038, .074) * orbit * max(.0, key);
  gl_FragColor = vec4(color, 1.);
}
