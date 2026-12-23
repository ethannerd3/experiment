// Layout and geometry for the southern lake and its islands.
// Pure data and predicates so the layout can be tested with node (tests/islands.cjs).
const archipelago=(()=>{
  const lake={x:0,z:-3200,r:2000};
  // Two resort islands (resort:true) and three wild islets. `inner` is where the sand band starts.
  const islands=[
    {id:'palm',name:'Palm Bay Resort',x:0,z:-3200,r:800,inner:740,resort:true},
    {id:'sunset',name:'Sunset Cay Resort',x:1350,z:-3000,r:320,inner:272,resort:true},
    {id:'pelican',name:'Pelican Rock',x:-1250,z:-3550,r:120,inner:100},
    {id:'turtle',name:'Turtle Shoal',x:-350,z:-4350,r:160,inner:134},
    {id:'coral',name:'Coral Spit',x:420,z:-2060,r:100,inner:84}
  ];
  const rect=(id,x0,x1,z0,z1,kind='pier')=>({id,kind,x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1)});
  // Walkable timber piers and decks standing in the water.
  const docks=[
    rect('harbour',-6,6,-1262,-1190),
    rect('palmNorth',-6,6,-2412,-2335),
    rect('palmMarina',-872,-792,-3206,-3194),
    rect('sunsetDock',955,1036,-3006,-2994),
    rect('boardwalk',1664,1800,-3003,-2997),
    rect('boardwalkHead',1790,1810,-3010,-2990),
    rect('villaDeck1',1704,1716,-3015,-3003,'deck'),
    rect('villaDeck2',1704,1716,-2997,-2985,'deck'),
    rect('villaDeck3',1754,1766,-3015,-3003,'deck'),
    rect('villaDeck4',1754,1766,-2997,-2985,'deck'),
    rect('pelicanDock',-1135,-1095,-3553,-3547),
    rect('turtleDock',-353,-347,-4195,-4150),
    rect('coralDock',417,423,-2200,-2155)
  ];
  // Ferry and water-taxi stops. x/z is where a passenger stands, h faces inland.
  const stops=[
    {id:'harbour',name:'Mainland Harbour',x:0,z:-1250,h:0},
    {id:'palmNorth',name:'Palm Bay · North Pier',x:0,z:-2345,h:Math.PI},
    {id:'palmMarina',name:'Palm Bay · Marina',x:-865,z:-3200,h:Math.PI/2},
    {id:'sunsetDock',name:'Sunset Cay · Dock',x:962,z:-3000,h:Math.PI/2},
    {id:'pelicanDock',name:'Pelican Rock',x:-1102,z:-3550,h:-Math.PI/2},
    {id:'turtleDock',name:'Turtle Shoal',x:-350,z:-4157,h:Math.PI},
    {id:'coralDock',name:'Coral Spit',x:420,z:-2197,h:0}
  ];
  const LAND_Y=0.34,DECK_Y=0.6;
  const islandAt=(x,z,pad=0)=>islands.find(i=>Math.hypot(x-i.x,z-i.z)<=i.r+pad)||null;
  const dockAt=(x,z,pad=0)=>docks.find(d=>x>=d.x0-pad&&x<=d.x1+pad&&z>=d.z0-pad&&z<=d.z1+pad)||null;
  const inLake=(x,z)=>Math.hypot(x-lake.x,z-lake.z)<lake.r;
  // Vehicles float anywhere in the lake that is not island sand.
  const isWater=(x,z)=>inLake(x,z)&&!islandAt(x,z,-2);
  // People may stand on shore, on an island, or on a dock; never in open water.
  const walkable=(x,z)=>!inLake(x,z)||!!islandAt(x,z)||!!dockAt(x,z);
  const surface=(x,z)=>dockAt(x,z)?DECK_Y:islandAt(x,z)?LAND_Y:0;
  return {lake,islands,docks,stops,LAND_Y,DECK_Y,islandAt,dockAt,inLake,isWater,walkable,surface};
})();
