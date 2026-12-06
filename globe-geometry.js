export const approximate=p=>typeof p?.precision==='string'&&/approximate|centroid|city|country|state|region/i.test(p.precision);
export function routePoint(d,t){const {from:a,to:b}=d.segment;return {lat:a.lat+(b.lat-a.lat)*t,lng:a.lon+(b.lon-a.lon)*t}}
