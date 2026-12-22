import{n as e,t}from"./three.module-B9Yv0P9M.js";import{D as n,H as r,I as i,On as a,R as o,er as s,i as c,it as l,nr as u,ot as d,p as f,rt as p,st as m,tr as h,vt as g,wt as _}from"./three.core-C--5OK1a.js";import{LightPool as v,Practical as y,PracticalVisual as b,ProbeVolume as x,buildSkyEquirect as S,clamp as C,defaultPracticals as w,kelvinColor as T,lerp as E,resolveLighting as D}from"./LightRig-DvIFL2G7.js";var O=new d,k=class e{constructor(e){e||={},this.zNear=e.webGL===!0?-1:0,this.zFar=1,this.vertices={near:[new h,new h,new h,new h],far:[new h,new h,new h,new h]},e.projectionMatrix!==void 0&&this.setFromProjectionMatrix(e.projectionMatrix,e.maxFar||1e4),e.reversedDepth===!0&&(this.zNear=1,this.zFar=0)}setFromProjectionMatrix(e,t){let n=this.zNear,r=this.zFar,i=e.elements[11]===0;return O.copy(e).invert(),this.vertices.near[0].set(1,1,n),this.vertices.near[1].set(1,-1,n),this.vertices.near[2].set(-1,-1,n),this.vertices.near[3].set(-1,1,n),this.vertices.near.forEach(function(e){e.applyMatrix4(O)}),this.vertices.far[0].set(1,1,r),this.vertices.far[1].set(1,-1,r),this.vertices.far[2].set(-1,-1,r),this.vertices.far[3].set(-1,1,r),this.vertices.far.forEach(function(e){e.applyMatrix4(O);let n=Math.abs(e.z);i?e.z*=Math.min(t/n,1):e.multiplyScalar(Math.min(t/n,1))}),this.vertices}split(t,n){for(;t.length>n.length;)n.push(new e);n.length=t.length;let r=this.vertices.near[0].z,i=this.vertices.far[0].z;for(let e=0;e<t.length;e++){let a=n[e];if(e===0)for(let e=0;e<4;e++)a.vertices.near[e].copy(this.vertices.near[e]);else{let n=(t[e-1]*i-r)/(i-r);for(let e=0;e<4;e++)a.vertices.near[e].lerpVectors(this.vertices.near[e],this.vertices.far[e],n)}if(e===t.length-1)for(let e=0;e<4;e++)a.vertices.far[e].copy(this.vertices.far[e]);else{let n=(t[e]*i-r)/(i-r);for(let e=0;e<4;e++)a.vertices.far[e].lerpVectors(this.vertices.near[e],this.vertices.far[e],n)}}}toSpace(e,t){for(let n=0;n<4;n++)t.vertices.near[n].copy(this.vertices.near[n]).applyMatrix4(e),t.vertices.far[n].copy(this.vertices.far[n]).applyMatrix4(e)}},A={lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );

vec3 geometryClearcoatNormal = vec3( 0.0 );

#ifdef USE_CLEARCOAT

	geometryClearcoatNormal = clearcoatNormal;

#endif

#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		// Iridescence F0 approximation
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif

IncidentLight directLight;

#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )

	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {

		pointLight = pointLights[ i ];

		getPointLightInfo( pointLight, geometryPosition, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;

		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )

	SpotLight spotLight;
 	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;

	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {

		spotLight = spotLights[ i ];

		getSpotLightInfo( spotLight, geometryPosition, directLight );

  		// spot lights are ordered [shadows with maps, shadows without maps, maps without shadows, none]
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;

		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && defined( USE_CSM ) && defined( CSM_CASCADES )

	DirectionalLight directionalLight;
	float linearDepth = (vViewPosition.z) / (shadowFar - cameraNear);
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif

	#if defined( USE_SHADOWMAP ) && defined( CSM_FADE )
		vec2 cascade;
		float cascadeCenter;
		float closestEdge;
		float margin;
		float csmx;
		float csmy;

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

			directionalLight = directionalLights[ i ];
			getDirectionalLightInfo( directionalLight, directLight );

			#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
				// NOTE: Depth gets larger away from the camera.
				// cascade.x is closer, cascade.y is further
				cascade = CSM_cascades[ i ];
				cascadeCenter = ( cascade.x + cascade.y ) / 2.0;
				closestEdge = linearDepth < cascadeCenter ? cascade.x : cascade.y;
				margin = 0.25 * pow( closestEdge, 2.0 );
				csmx = cascade.x - margin / 2.0;
				csmy = cascade.y + margin / 2.0;
				if( linearDepth >= csmx && ( linearDepth < csmy || UNROLLED_LOOP_INDEX == CSM_CASCADES - 1 ) ) {

					float dist = min( linearDepth - csmx, csmy - linearDepth );
					float ratio = clamp( dist / margin, 0.0, 1.0 );

					vec3 prevColor = directLight.color;
					directionalLightShadow = directionalLightShadows[ i ];
					directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

					bool shouldFadeLastCascade = UNROLLED_LOOP_INDEX == CSM_CASCADES - 1 && linearDepth > cascadeCenter;
					directLight.color = mix( prevColor, directLight.color, shouldFadeLastCascade ? ratio : 1.0 );

					ReflectedLight prevLight = reflectedLight;
					RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

					bool shouldBlend = UNROLLED_LOOP_INDEX != CSM_CASCADES - 1 || UNROLLED_LOOP_INDEX == CSM_CASCADES - 1 && linearDepth < cascadeCenter;
					float blendRatio = shouldBlend ? ratio : 1.0;

					reflectedLight.directDiffuse = mix( prevLight.directDiffuse, reflectedLight.directDiffuse, blendRatio );
					reflectedLight.directSpecular = mix( prevLight.directSpecular, reflectedLight.directSpecular, blendRatio );
					reflectedLight.indirectDiffuse = mix( prevLight.indirectDiffuse, reflectedLight.indirectDiffuse, blendRatio );
					reflectedLight.indirectSpecular = mix( prevLight.indirectSpecular, reflectedLight.indirectSpecular, blendRatio );

				}
			#endif

		}
		#pragma unroll_loop_end
	#elif defined (USE_SHADOWMAP)

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

			directionalLight = directionalLights[ i ];
			getDirectionalLightInfo( directionalLight, directLight );

			#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )

				directionalLightShadow = directionalLightShadows[ i ];
				if(linearDepth >= CSM_cascades[UNROLLED_LOOP_INDEX].x && linearDepth < CSM_cascades[UNROLLED_LOOP_INDEX].y) directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

				if(linearDepth >= CSM_cascades[UNROLLED_LOOP_INDEX].x && (linearDepth < CSM_cascades[UNROLLED_LOOP_INDEX].y || UNROLLED_LOOP_INDEX == CSM_CASCADES - 1)) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

			#endif

		}
		#pragma unroll_loop_end

	#elif ( NUM_DIR_LIGHT_SHADOWS > 0 )
		// note: no loop here - all CSM lights are in fact one light only
		getDirectionalLightInfo( directionalLights[0], directLight );
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	#endif

	#if ( NUM_DIR_LIGHTS > NUM_DIR_LIGHT_SHADOWS)
		// compute the lights not casting shadows (if any)

		#pragma unroll_loop_start
		for ( int i = NUM_DIR_LIGHT_SHADOWS; i < NUM_DIR_LIGHTS; i ++ ) {

			directionalLight = directionalLights[ i ];

			getDirectionalLightInfo( directionalLight, directLight );

			RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

		}
		#pragma unroll_loop_end

	#endif

#endif


#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && !defined( USE_CSM ) && !defined( CSM_CASCADES )

	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

		directionalLight = directionalLights[ i ];

		getDirectionalLightInfo( directionalLight, directLight );

		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif

		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )

	RectAreaLight rectAreaLight;

	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {

		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	}
	#pragma unroll_loop_end

#endif

#if defined( RE_IndirectDiffuse )

	vec3 iblIrradiance = vec3( 0.0 );

	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

	#if defined( USE_LIGHT_PROBES )

		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );

	#endif

	#if ( NUM_HEMI_LIGHTS > 0 )

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );

		}
		#pragma unroll_loop_end

	#endif

#endif

#if defined( RE_IndirectSpecular )

	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );

#endif
`,lights_pars_begin:`
#if defined( USE_CSM ) && defined( CSM_CASCADES )
uniform vec2 CSM_cascades[CSM_CASCADES];
uniform float cameraNear;
uniform float shadowFar;
#endif
	`+e.lights_pars_begin},j=new d,M=new k({webGL:!0}),N=new h,P=new h,F=new c,I=[],L=[],R=new d,z=new d,B=new h(0,1,0),V=class{constructor(e){this.camera=e.camera,this.parent=e.parent,this.cascades=e.cascades||3,this.maxFar=e.maxFar||1e5,this.mode=e.mode||`practical`,this.shadowMapSize=e.shadowMapSize||2048,this.shadowBias=e.shadowBias||1e-6,this.lightDirection=e.lightDirection||new h(1,-1,1).normalize(),this.lightIntensity=e.lightIntensity||3,this.lightNear=e.lightNear||1,this.lightFar=e.lightFar||2e3,this.lightMargin=e.lightMargin||200,this.customSplitsCallback=e.customSplitsCallback,this.fade=!1,this.mainFrustum=new k({webGL:!0}),this.frustums=[],this.breaks=[],this.lights=[],this.shaders=new Map,this._createLights(),this.updateFrustums(),this._injectInclude()}_createLights(){for(let e=0;e<this.cascades;e++){let e=new n(16777215,this.lightIntensity);e.castShadow=!0,e.shadow.mapSize.width=this.shadowMapSize,e.shadow.mapSize.height=this.shadowMapSize,e.shadow.camera.near=this.lightNear,e.shadow.camera.far=this.lightFar,e.shadow.bias=this.shadowBias,this.parent.add(e),this.parent.add(e.target),this.lights.push(e)}}_initCascades(){let e=this.camera;e.updateProjectionMatrix(),this.mainFrustum.setFromProjectionMatrix(e.projectionMatrix,this.maxFar),this.mainFrustum.split(this.breaks,this.frustums)}_updateShadowBounds(){let e=this.frustums;for(let t=0;t<e.length;t++){let e=this.lights[t].shadow.camera,n=this.frustums[t],r=n.vertices.near,i=n.vertices.far,a=i[0],o;o=a.distanceTo(i[2])>a.distanceTo(r[2])?i[2]:r[2];let s=a.distanceTo(o);if(this.fade){let e=this.camera,t=Math.max(e.far,this.maxFar),r=.25*(n.vertices.far[0].z/(t-e.near))**2*(t-e.near);s+=r}e.left=-s/2,e.right=s/2,e.top=s/2,e.bottom=-s/2,e.updateProjectionMatrix()}}_getBreaks(){let e=this.camera,t=Math.min(e.far,this.maxFar);switch(this.breaks.length=0,this.mode){case`uniform`:n(this.cascades,e.near,t,this.breaks);break;case`logarithmic`:r(this.cascades,e.near,t,this.breaks);break;case`practical`:i(this.cascades,e.near,t,.5,this.breaks);break;case`custom`:this.customSplitsCallback===void 0&&console.error(`CSM: Custom split scheme callback not defined.`),this.customSplitsCallback(this.cascades,e.near,t,this.breaks)}function n(e,t,n,r){for(let i=1;i<e;i++)r.push((t+(n-t)*i/e)/n);r.push(1)}function r(e,t,n,r){for(let i=1;i<e;i++)r.push(t*(n/t)**(i/e)/n);r.push(1)}function i(e,t,i,a,o){I.length=0,L.length=0,r(e,t,i,L),n(e,t,i,I);for(let t=1;t<e;t++)o.push(l.lerp(I[t-1],L[t-1],a));o.push(1)}}update(){let e=this.camera,t=this.frustums;R.lookAt(P,this.lightDirection,B),z.copy(R).invert();for(let n=0;n<t.length;n++){let r=this.lights[n],i=r.shadow.camera,a=(i.right-i.left)/this.shadowMapSize,o=(i.top-i.bottom)/this.shadowMapSize;j.multiplyMatrices(z,e.matrixWorld),t[n].toSpace(j,M);let s=M.vertices.near,c=M.vertices.far;F.makeEmpty();for(let e=0;e<4;e++)F.expandByPoint(s[e]),F.expandByPoint(c[e]);F.getCenter(N),N.z=F.max.z+this.lightMargin,N.x=Math.floor(N.x/a)*a,N.y=Math.floor(N.y/o)*o,N.applyMatrix4(R),r.position.copy(N),r.target.position.copy(N),r.target.position.x+=this.lightDirection.x,r.target.position.y+=this.lightDirection.y,r.target.position.z+=this.lightDirection.z}}_injectInclude(){e.lights_fragment_begin=A.lights_fragment_begin,e.lights_pars_begin=A.lights_pars_begin}setupMaterial(e){e.defines=e.defines||{},e.defines.USE_CSM=1,e.defines.CSM_CASCADES=this.cascades,this.fade&&(e.defines.CSM_FADE=``);let t=[],n=this,r=this.shaders;e.onBeforeCompile=function(i){let a=Math.min(n.camera.far,n.maxFar);n._getExtendedBreaks(t),i.uniforms.CSM_cascades={value:t},i.uniforms.cameraNear={value:n.camera.near},i.uniforms.shadowFar={value:a},r.set(e,i)},r.set(e,null)}_updateUniforms(){let e=Math.min(this.camera.far,this.maxFar);this.shaders.forEach(function(t,n){if(t!==null){let n=t.uniforms;this._getExtendedBreaks(n.CSM_cascades.value),n.cameraNear.value=this.camera.near,n.shadowFar.value=e}!this.fade&&`CSM_FADE`in n.defines?(delete n.defines.CSM_FADE,n.needsUpdate=!0):this.fade&&!(`CSM_FADE`in n.defines)&&(n.defines.CSM_FADE=``,n.needsUpdate=!0)},this)}_getExtendedBreaks(e){for(;e.length<this.breaks.length;)e.push(new s);e.length=this.breaks.length;for(let t=0;t<this.cascades;t++){let n=this.breaks[t],r=this.breaks[t-1]||0;e[t].x=r,e[t].y=n}}updateFrustums(){this._getBreaks(),this._initCascades(),this._updateShadowBounds(),this._updateUniforms()}remove(){for(let e=0;e<this.lights.length;e++)this.parent.remove(this.lights[e].target),this.parent.remove(this.lights[e])}dispose(){let e=this.shaders;e.forEach(function(e,t){delete t.onBeforeCompile,delete t.defines.USE_CSM,delete t.defines.CSM_CASCADES,delete t.defines.CSM_FADE,e!==null&&(delete e.uniforms.CSM_cascades,delete e.uniforms.cameraNear,delete e.uniforms.shadowFar),t.needsUpdate=!0}),e.clear()}},H=Math.PI/180,U={low:{point:4,pointShadows:0,spot:0,spotShadows:0,pointRes:256,spotRes:512,probe:[16,4,16],probeSize:76},med:{point:6,pointShadows:0,spot:2,spotShadows:0,pointRes:384,spotRes:512,probe:[20,4,20],probeSize:84},high:{point:12,pointShadows:0,spot:3,spotShadows:0,pointRes:512,spotRes:1024,probe:[24,5,24],probeSize:92},ultra:{point:14,pointShadows:0,spot:3,spotShadows:0,pointRes:512,spotRes:1024,probe:[28,5,28],probeSize:96}},W=`NONA_PROBEVOL`,G=`#include <lights_fragment_maps>`,K=`NONA_HERORIM`,q=.4,J=[`#include <tonemapping_fragment>`,`#include <colorspace_fragment>`,`#include <dithering_fragment>`],Y=new h,X=new h,Z=new h,Q=new d,$=class{static id=`lighting`;constructor(e){this.engine=e,this.enabled=!1,this.autoPracticals=!0,this.csm=null,this.practicals=[],this.pointPool=null,this.spotPool=null,this.probes=null,this.hemi=null,this.rim=null,this.rimTarget=null,this.heroPool=null,this._heroRim={gain:.62,pow:1.6,wrap:.48,kick:.45,pool:.52,poolBias:1.35,ceil:.8},this._rimUniforms={nonaRimDir:{value:new h(0,.45,1).normalize()},nonaRimCol:{value:new h(0,0,0)},nonaRimTune:{value:new u(1.6,.48,.8,.3)}},this._materials=new Set,this._pending=[],this._skipMaterials=new WeakSet,this.sun={dir:new h(-.45,-.82,-.35).normalize(),color:new f(1,1,1),intensity:0,enabled:!1,shadow:!0,ownedBySky:!1},this.preset=D(`combat`,{env:{biome:`crypt`,interior:!0}}),this.focus=new h,this._frustum=new o,this._syncPending=!0,this._lastCamKey=``,this._scenarioFrame=-1,this._autoSpawned=[],this._externalTorches=0,this._envRT=null,this._envSrc=null,this._envOwned=!1,this._fogOwned=!1,this._prevSceneOnBeforeRender=null,this._chunkBackup=null,this._probeUniforms={nonaProbeVol:{value:null},nonaProbeMin:{value:new h},nonaProbeInvSize:{value:new h(1,1,1)},nonaProbeParams:{value:new s(1,4)},nonaWallFill:{value:new f(0,0,0)}};let t=e.bus;this._off=[t.on(`lighting:register`,e=>{e&&(Array.isArray(e)?this.registerMaterials(e):e.materials?this.registerMaterials(e.materials):e.material?this.registerMaterial(e.material):e.isMaterial&&this.registerMaterial(e))}),t.on(`lighting:rescan`,()=>this._scanScene()),t.on(`lighting:torch`,e=>{e&&this.addTorch(e)}),t.on(`sky:sun`,e=>this._onSkySun(e)),t.on(`sky:env`,e=>this._onSkyEnv(e))],e.lighting=this}async init(){let t=this.engine,i=t.scene,a=t.quality??{},o=U[a.tier]??U.ultra;this.tier=o,this.hemi=new r(2240838,1314057,.2),this.hemi.name=`nona.hemi`,this.hemi.position.set(0,40,0),i.add(this.hemi),this.rim=new n(5997229,.5),this.rim.name=`nona.rim`,this.rim.castShadow=!1,this.rimTarget=new g,this.rimTarget.name=`nona.rim.target`,i.add(this.rimTarget),this.rim.target=this.rimTarget,i.add(this.rim),this._buildHeroPool();try{this._chunkBackup={begin:e.lights_fragment_begin,pars:e.lights_pars_begin};let n=C(a.cascades??4,2,4),r=C(a.shadowRes??2048,512,4096);for(;r>1024&&r*r*n>16777216;)r>>=1;this.shadowRes=r,this.csm=new V({camera:t.camera,parent:i,cascades:n,maxFar:this.preset.maxFar,mode:`custom`,customSplitsCallback:ee,shadowMapSize:r,shadowBias:0,lightDirection:this.sun.dir.clone(),lightIntensity:0,lightNear:1,lightFar:320,lightMargin:70}),this.csm.fade=!0,this.csm.updateFrustums();for(let e=0;e<this.csm.lights.length;e++){let t=this.csm.lights[e];t.name=`nona.csm.${e}`,t.intensity=0,t.shadow.autoUpdate=!0}this._tuneCascadeBias(),this._patchCSMChunk()}catch(e){console.warn(`[lighting] CSM unavailable, falling back to a single shadowed key —`,e),this.csm=null,this._restoreChunks(),this.keyLight=new n(16777215,0),this.keyLight.castShadow=!0,this.keyLight.shadow.mapSize.setScalar(C(a.shadowRes??2048,512,2048)),this.keyLight.shadow.camera.left=-50,this.keyLight.shadow.camera.right=50,this.keyLight.shadow.camera.top=50,this.keyLight.shadow.camera.bottom=-50,this.keyLight.shadow.camera.near=1,this.keyLight.shadow.camera.far=220,this.keyLight.shadow.normalBias=.05,this.keyLight.shadow.bias=-2e-4,this.keyLight.shadow.radius=3,this.keyTarget=new g,i.add(this.keyTarget,this.keyLight),this.keyLight.target=this.keyTarget}this.pointPool=new v(i,{kind:`point`,size:o.point,shadowSlots:o.pointShadows,shadowRes:o.pointRes}),this.spotPool=new v(i,{kind:`spot`,size:o.spot,shadowSlots:o.spotShadows,shadowRes:o.spotRes});try{let[e,t,n]=o.probe;this.probes=new x({nx:e,ny:t,nz:n,sizeX:o.probeSize,sizeY:17,sizeZ:o.probeSize,scale:4}),this._probeUniforms.nonaProbeVol.value=this.probes.texture,this._probeUniforms.nonaProbeInvSize.value.copy(this.probes.texInvSize),this._probeUniforms.nonaProbeParams.value.set(this.preset.probeIntensity,this.probes.scale)}catch(e){console.warn(`[lighting] probe volume disabled —`,e),this.probes=null}this._refreshEnvironment(),this._prevSceneOnBeforeRender=i.onBeforeRender,i.onBeforeRender=(e,t,n,r)=>{try{this._prevSceneOnBeforeRender?.call(i,e,t,n,r)}catch(e){console.error(`[lighting:chain]`,e)}if(n===this.engine.camera)try{this._syncForRender()}catch(e){console.error(`[lighting:sync]`,e)}},this.enabled=!0;let s=this._pending;this._pending=[];for(let e of s)this.registerMaterial(e);this._scanScene(),this.applyScenario(t.scenario?.name??`combat`,t.scenario??{env:{biome:`crypt`,interior:!0}}),t.bus.emit(`lighting:ready`,{lighting:this})}dispose(){for(let e of this._off)try{e()}catch{}this._off.length=0;let e=this.engine.scene;this._prevSceneOnBeforeRender!==null&&(e.onBeforeRender=this._prevSceneOnBeforeRender,this._prevSceneOnBeforeRender=null);for(let e of this._materials)this._unhookMaterial(e);if(this._materials.clear(),this.pointPool?.dispose(),this.spotPool?.dispose(),this._clearAutoPracticals(),this.practicals.length=0,this.csm){try{this.csm.dispose(),this.csm.remove()}catch{}this.csm=null}if(this._restoreChunks(),this.hemi&&e.remove(this.hemi),this.rim&&(e.remove(this.rim),e.remove(this.rimTarget)),this.heroPool){try{e.remove(this.heroPool.mesh),this.heroPool.geo.dispose(),this.heroPool.mat.dispose()}catch{}this.heroPool=null}this.keyLight&&(e.remove(this.keyLight),e.remove(this.keyTarget),this.keyLight.shadow.dispose()),this.probes?.dispose(),this._envOwned&&e.environment===this._envRT?.texture&&(e.environment=null),this._envRT?.dispose(),this._envSrc?.dispose(),this._fogOwned&&(e.fog=null),this.enabled=!1,this.engine.lighting===this&&(this.engine.lighting=null)}resize(){if(this.csm)try{this.csm.updateFrustums(),this._tuneCascadeBias()}catch{}}registerMaterial(e){if(!e||!e.isMaterial||this._materials.has(e)||this._skipMaterials.has(e))return e;if(e.userData?.noCSM||!(e.isMeshStandardMaterial||e.isMeshPhysicalMaterial||e.isMeshPhongMaterial||e.isMeshLambertMaterial||e.isMeshToonMaterial))return this._skipMaterials.add(e),e;if(!this.enabled)return this._pending.push(e),e;try{let t=Object.getOwnPropertyDescriptor(e,`onBeforeCompile`),n=!!(t&&typeof t.get==`function`),r=!n&&typeof e.onBeforeCompile==`function`&&e.onBeforeCompile!==p.prototype.onBeforeCompile&&!e.userData.__nonaHook?e.onBeforeCompile:null,i=null;this.csm&&(this.csm.setupMaterial(e),n||(i=e.onBeforeCompile));let a=!!this.probes&&!e.isMeshToonMaterial;a&&(e.defines=Object.assign(e.defines||{},{[W]:1}));let o=this._heroRimGain(e);o&&(e.defines=Object.assign(e.defines||{},{[K]:1}));let s=this;e.onBeforeCompile=function(e,t){if(i)try{i.call(this,e,t)}catch(e){console.error(`[lighting:csm-hook]`,e)}if(a)try{s._injectProbe(e)}catch(e){console.error(`[lighting:probe-hook]`,e)}if(r)try{r.call(this,e,t)}catch(e){console.error(`[lighting:user-hook]`,e)}if(o)try{s._injectHeroRim(e,o)}catch(e){console.error(`[lighting:rim-hook]`,e)}},e.userData.__nonaHook=!0,e.needsUpdate=!0,this._materials.add(e)}catch(t){console.warn(`[lighting] could not register material —`,t),this._skipMaterials.add(e)}return e}registerMaterials(e){if(e)for(let t of e)Array.isArray(t)?this.registerMaterials(t):this.registerMaterial(t)}unregisterMaterial(e){this._materials.has(e)&&(this._unhookMaterial(e),this._materials.delete(e))}addTorch(e={}){let t=new y(e);if(this.practicals.push(t),e.__auto||this._externalTorches++,e.glow)try{t.visual=new b(typeof e.glow==`number`?e.glow:1),t.visual.group.position.copy(t.basePosition),this.engine.scene.add(t.visual.group)}catch{t.visual=null}return t}removeTorch(e){let t=typeof e==`number`?this.practicals.find(t=>t.id===e):e;if(!t)return!1;let n=this.practicals.indexOf(t);return n<0?!1:(this.practicals.splice(n,1),t._slot&&=(t._slot.owner=null,t._slot.want=null,t._slot.fade=0,t._slot.light.intensity=0,null),t.visual?.dispose(),t.visual=null,!0)}sampleIrradiance(e,t=new f){return this.probes?this.probes.sample(e,t):t.setRGB(0,0,0)}setSun(e={},t=!0){let n=this.sun;if(e.dir)X.copy(e.dir),X.lengthSq()>1e-8&&n.dir.copy(X).normalize();else if(e.elevation!==void 0||e.azimuth!==void 0){let t=(e.elevation??45)*H,r=(e.azimuth??0)*H,i=Math.cos(t)*Math.sin(r),a=Math.sin(t),o=Math.cos(t)*Math.cos(r);n.dir.set(-i,-a,-o).normalize()}e.color!==void 0&&e.color!==null?n.color.set(e.color):e.kelvin!==void 0&&T(e.kelvin,n.color,e.saturation??1,e.coolBias??0),e.intensity!==void 0&&(n.intensity=Math.max(0,e.intensity)),e.shadow!==void 0&&(n.shadow=e.shadow!==!1),n.enabled=n.intensity>5e-4,this._applySunToLights(),t&&this.engine.bus.emit(`lighting:sun`,{dir:n.dir.clone(),color:n.color.clone(),intensity:n.intensity,enabled:n.enabled})}applyScenario(e,t){if(this.enabled)try{let n=D(e,t??{});this.preset=n,this._scenarioFrame=this.engine.clock.frame,this.hemi.color.set(n.hemi.sky),this.hemi.groundColor.set(n.hemi.ground),this.hemi.intensity=n.hemi.intensity,this.rim.color.set(n.rim.color),this.rim.intensity=Math.min(n.rim.intensity,q),this._resolveHeroRim(n,e),n.sun?this.setSun({elevation:n.sun.elevation,azimuth:n.sun.azimuth,kelvin:n.sun.kelvin,saturation:n.sun.saturation,coolBias:n.sun.coolBias,intensity:n.sun.intensity,shadow:n.sun.shadow}):(this.sun.intensity=0,this.sun.enabled=!1,this._applySunToLights(),this.engine.bus.emit(`lighting:sun`,{dir:this.sun.dir.clone(),color:this.sun.color.clone(),intensity:0,enabled:!1})),this.csm&&this.csm.maxFar!==n.maxFar&&(this.csm.maxFar=n.maxFar,this.csm.updateFrustums(),this._tuneCascadeBias()),this.probes&&this._probeUniforms.nonaProbeParams.value.set(n.probeIntensity,this.probes.scale),this._applyWallFill(n),this._refreshEnvironment(),this._maybeFog(n),this._clearAutoPracticals(),this._externalTorches=this.practicals.length,this._skySun&&this._applySkySun(this._skySun),this._syncPending=!0}catch(e){console.error(`[lighting:applyScenario]`,e)}}_resolveHeroRim(e,t){this.engine.renderer?.toneMappingExposure;let n=this._heroRim,r=t===`closeup`||t===`inventory`,i=C(.34+e.rim.intensity*.4,.34,.62);n.gain=C(i*(r?.55:1),.18,.62),n.pow=r?3.4:1.6,n.wrap=r?.16:.48,n.kick=r?.06:.62,n.ceil=.8,n.pool=e.interior?.72:.48,n.poolBias=r?.25:1.1,this._rimUniforms.nonaRimTune.value.set(n.pow,n.wrap,n.ceil,n.kick),this.heroPool&&(this.heroPool.mat.uniforms.uPool.value.x=n.pool)}update(e,t){if(this.enabled){for(let e=0;e<this.practicals.length;e++)this.practicals[e].tick(t);this.autoPracticals&&this._externalTorches===0&&this._autoSpawned.length===0&&this._scenarioFrame>=0&&this.engine.clock.frame-this._scenarioFrame>=20&&this._spawnAutoPracticals(),this.engine.clock.frame&15||this._scanScene(),this._syncPending=!0}}_syncForRender(){if(!this.enabled||!this._syncPending)return;this._syncPending=!1;let e=this.engine,t=e.camera,n=e.clock.dt||1/60;if(this.csm){let e=`${t.fov}|${t.aspect}|${t.near}|${t.far}|${this.csm.maxFar}`;if(e!==this._lastCamKey){this._lastCamKey=e;try{this.csm.updateFrustums(),this._tuneCascadeBias()}catch(e){console.error(`[lighting:csm]`,e)}}}if(this._computeFocus(t,Y),this.focus.lerp(Y,.25),Q.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Q),this.csm&&this.sun.enabled&&this.sun.shadow!==!1)try{this.csm.update();for(let e=0;e<this.csm.lights.length;e++){let t=this.csm.lights[e];t.updateMatrixWorld(!0),t.target.updateMatrixWorld(!0)}}catch(e){console.error(`[lighting:csm-update]`,e)}else if(this.csm&&this.sun.enabled)try{this._aimUnshadowedKey()}catch(e){console.error(`[lighting:key-aim]`,e)}else this.keyLight&&this.sun.enabled&&(this.keyLight.position.copy(this.focus).addScaledVector(this.sun.dir,-90),this.keyTarget.position.copy(this.focus),this.keyLight.updateMatrixWorld(!0),this.keyTarget.updateMatrixWorld(!0));this._updateRim(t);let r=e.clock.frame|0;this.pointPool&&(this.pointPool.select(this.practicals,t,this._frustum,n),this.pointPool.apply(r)),this.spotPool&&(this.spotPool.select(this.practicals,t,this._frustum,n),this.spotPool.apply(r)),this._updateProbes()}_tuneCascadeBias(){if(!this.csm)return;let e=this.shadowRes,t=Math.max(1,this.csm.lightFar-this.csm.lightNear);for(let n=0;n<this.csm.lights.length;n++){let r=this.csm.lights[n],i=r.shadow.camera,a=Math.max(.001,i.right-i.left)/e;r.shadow.normalBias=C(a*1.55,.012,.34),r.shadow.bias=-C(a*1.2/t,12e-6,9e-4),r.shadow.radius=C(.055/a,1,4.5),r.shadow.mapSize.setScalar(e),r.shadow.intensity=1}}_patchCSMChunk(){try{let t=this._chunkBackup?.begin??``,n=e.lights_fragment_begin;if(!n.includes(`USE_LIGHT_PROBES_GRID`)&&t.includes(`USE_LIGHT_PROBES_GRID`)){let t=n.lastIndexOf(`#if defined( RE_IndirectSpecular )`),r=t>0?n.lastIndexOf(`#endif`,t):-1;r>0&&(e.lights_fragment_begin=n.slice(0,r)+`
	#ifdef USE_LIGHT_PROBES_GRID
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );
	#endif

`+n.slice(r))}}catch(e){console.warn(`[lighting] probe-grid chunk patch skipped —`,e)}}_restoreChunks(){this._chunkBackup&&=(e.lights_fragment_begin=this._chunkBackup.begin,e.lights_pars_begin=this._chunkBackup.pars,null)}_aimUnshadowedKey(){let e=this.csm.lights;for(let t=0;t<e.length;t++){let n=e[t];n.position.copy(this.focus).addScaledVector(this.sun.dir,-90),n.target.position.copy(this.focus),n.updateMatrixWorld(!0),n.target.updateMatrixWorld(!0)}}_applyWallFill(e){let t=e?.wallFill,n=this._probeUniforms.nonaWallFill.value;t?n.set(t.color).multiplyScalar(t.intensity??1):n.setRGB(0,0,0)}_injectProbe(e){if(!e.fragmentShader.includes(G))return;let t=this._probeUniforms;e.uniforms.nonaProbeVol=t.nonaProbeVol,e.uniforms.nonaProbeMin=t.nonaProbeMin,e.uniforms.nonaProbeInvSize=t.nonaProbeInvSize,e.uniforms.nonaProbeParams=t.nonaProbeParams,e.uniforms.nonaWallFill=t.nonaWallFill,e.fragmentShader=`#ifdef ${W}
uniform highp sampler3D nonaProbeVol;
uniform vec3 nonaProbeMin;
uniform vec3 nonaProbeInvSize;
uniform vec2 nonaProbeParams;
uniform vec3 nonaWallFill;
#endif
`+e.fragmentShader.replace(G,`${G}
#if defined( ${W} ) && defined( RE_IndirectDiffuse )
	{
		// world position reconstructed from view space (no extra varyings)
		vec3 sctWP = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 sctUVW = ( sctWP - nonaProbeMin ) * nonaProbeInvSize;
		vec3 sctCl = clamp( sctUVW, vec3( 0.0 ), vec3( 1.0 ) );
		float sctEdge = 1.0 - smoothstep( 0.0, 0.10, length( sctUVW - sctCl ) );
		irradiance += texture( nonaProbeVol, sctCl ).rgb * nonaProbeParams.x * nonaProbeParams.y * sctEdge;

		/* ORIENTED INTERIOR WALL BOUNCE. \`geometryNormal\` is VIEW space, and
		 * this term has to be keyed off world up, so rotate it back: for the
		 * orthonormal view rotation, \`n * mat3( viewMatrix )\` is
		 * \`transpose( R ) * n\`, which is the inverse. Same trick the world
		 * position above uses, and it costs no new varying.
		 *
		 * The weight is 1 - |n.y|: full on a vertical wall, zero on a floor or
		 * a ceiling. That is the shape a room has and a hemisphere does not,
		 * and the zero at n.y = -1 is what keeps overhangs and undersides at
		 * true black instead of turning the frame milky. Squaring is wrong
		 * here — it would collapse the 45-degree bevels that make up most of
		 * the rock silhouette, and those are exactly the faces at issue.
		 *
		 * Adding into \`irradiance\` (not into \`reflectedLight\`) is deliberate:
		 * it keeps the term inside the aoMap multiply that follows in
		 * \`aomap_fragment\`, so it reads as lit stone with cavities rather
		 * than as a flat lift. */
		vec3 sctWN = geometryNormal * mat3( viewMatrix );
		irradiance += nonaWallFill * ( 1.0 - min( abs( sctWN.y ), 1.0 ) );
	}
#endif`)}_heroRimGain(e){let t=e.userData??{},n=t.charRim!==void 0&&t.charRim!==null?t.charRim:t.heroRim,r=null;if(n!=null){if(n===!1)return null;r=n===!0?1:Number(n)}else typeof e.name==`string`&&e.name.startsWith(`hero_`)&&(r=1);return r===null||!Number.isFinite(r)||r<=0?null:{value:r}}_injectHeroRim(e,t){let n=e.fragmentShader;if(!n.includes(`vViewPosition`)||!n.includes(`#include <normal_fragment_begin>`))return;let r=null;for(let e of J)if(n.includes(e)){r=e;break}if(!r)return;let i=this._rimUniforms;e.uniforms.nonaRimDir=i.nonaRimDir,e.uniforms.nonaRimCol=i.nonaRimCol,e.uniforms.nonaRimTune=i.nonaRimTune,e.uniforms.nonaRimGain=t,e.fragmentShader=`#ifdef ${K}
uniform vec3 nonaRimDir;    // world-space direction TOWARD the rim source
uniform vec3 nonaRimCol;    // linear colour, premultiplied by scenario intensity
uniform vec4 nonaRimTune;   // x: fresnel power, y: terminator wrap, z: scene-linear ceiling, w: kicker gain
uniform float nonaRimGain;  // per-material gain
#endif
`+n.replace(r,`#ifdef ${K}
	{
		vec3 sctRimN = normalize( normal );
		vec3 sctRimV = normalize( vViewPosition );
		// Which side of the figure the rim source is on. Everything below is
		// gated on this, so the camera-facing side stays dark and the term reads
		// as a LIGHT rather than as a cartoon outline drawn round the whole body.
		vec3 sctRimL = normalize( ( viewMatrix * vec4( nonaRimDir, 0.0 ) ).xyz );
		// ...and its mirror across the camera's vertical plane, at 0.62 weight.
		// ONE back light outlines ONE shoulder, and on a 12-25 px torso that is a
		// half-figure read: measured, the hero gained only 0.028 of body luma from
		// the single-lobe term while a broad-backed brute gained 0.062, purely
		// because the brute had more surface facing the one direction. The mirror
		// wraps the whole upper silhouette and still leaves a clear key side.
		vec3 sctRimL2 = vec3( -sctRimL.x, sctRimL.y, sctRimL.z );
		float sctSideA = clamp( ( dot( sctRimN, sctRimL ) + nonaRimTune.y ) /
			( 1.0 + nonaRimTune.y ), 0.0, 1.0 );
		float sctSideB = clamp( ( dot( sctRimN, sctRimL2 ) + nonaRimTune.y ) /
			( 1.0 + nonaRimTune.y ), 0.0, 1.0 );
		float sctRimSide = max( sctSideA, sctSideB * 0.62 );
		float sctRimSide2 = sctRimSide * sctRimSide;
		// LOBE 1 — the grazing band. Draws the actual outline.
		float sctRimEdge = pow( 1.0 - clamp( dot( sctRimV, sctRimN ), 0.0, 1.0 ), nonaRimTune.x );
		// LOBE 2 — a broad back-light kicker over the whole far side. At 20-40 px
		// of figure this is the half that survives the AA resolve; without it the
		// band is a single pixel and averages to nothing (see the note above).
		float sctRimLobe = sctRimEdge * sctRimSide2 + nonaRimTune.w * sctRimSide2 * sctRimSide;
		// Hard ceiling, in scene-linear units, so no per-material gain can ever
		// push the band over the bloom threshold no matter how it is tuned.
		gl_FragColor.rgb += min(
			nonaRimCol * ( sctRimLobe * nonaRimGain ),
			vec3( nonaRimTune.z ) );
	}
#endif
`+r)}_buildHeroPool(){try{let e=new _(5.6,5.6,1,1);e.rotateX(-Math.PI*.5);let t=new a({name:`nona.heroPool`,transparent:!0,depthWrite:!1,depthTest:!0,blending:5,blendEquation:100,blendSrc:200,blendDst:205,uniforms:{uPool:{value:new h(.52,2.25,.44)},tDepth:{value:null},uDepthOn:{value:0},uCam:{value:new s(.1,500)},uSoft:{value:.3}},vertexShader:`
          varying vec2 vP;
          varying vec4 vClip;
          varying vec3 vView;
          void main() {
            vP = position.xz;
            vec4 mv = modelViewMatrix * vec4( position, 1.0 );
            vView = mv.xyz;
            vClip = projectionMatrix * mv;
            gl_Position = vClip;
          }`,fragmentShader:`
          uniform vec3 uPool;   // x: peak darkening, y: outer radius (m), z: core fraction
          uniform sampler2D tDepth;
          uniform float uDepthOn;
          uniform vec2 uCam;    // near, far
          uniform float uSoft;  // metres over which an intruding surface fades the pool
          varying vec2 vP;
          varying vec4 vClip;
          varying vec3 vView;

          float poolViewZ( float d, float n, float f ) {
            return ( n * f ) / ( ( f - n ) * d - f );
          }
          void main() {
            float t = length( vP ) / uPool.y;
            /* Two lobes. The core is real contact occlusion directly under the
               body — it is mostly hidden BY the body, which is what occlusion
               looks like. The wide lobe is the composition half: a gentle ramp
               that pulls the local value down so the rim has something to read
               against, without ever forming an edge you could point at. The
               first pass squared the wide term, which collapsed it to nothing
               past half a metre and made the whole pool invisible at gameplay
               distance — a squared falloff is a spotlight, not ambient
               occlusion. Both terms reach exactly zero at the quad edge. */
            float wide = 1.0 - smoothstep( 0.06, 1.0, t );
            float core = 1.0 - smoothstep( 0.0, uPool.z, t );
            /* Reweighted 0.52/0.48 -> 0.60/0.40 with a wider core (uPool.z), because
               the core was only 0.45 m across and therefore hidden almost entirely
               by the body standing on it — measured, the whole pool removed 0.031
               of luma on average from the 232x205 px region it covers. The value
               that matters is the ground the figure is READ AGAINST, half a metre
               to two metres out, and that is the wide lobe's job. */
            float a = uPool.x * ( wide * 0.60 + core * 0.40 );

            /* Soft intersection with the world.
             *
             * This quad is flat and 4-vertex, but a crypt floor is not: it is
             * flagstones, steps and rubble at different heights. With an ordinary
             * depth test, every slab standing proud of the quad's plane clips it
             * along the slab's own straight edge, and the result is a hard-edged
             * rectangle that slides across the floor with the hero — which is
             * exactly how it was reported. Depth testing is therefore off and the
             * comparison is done here, so an intruding surface *fades* the pool
             * over uSoft metres instead of cutting it.
             *
             * Sign: the quad sits ~3.5 cm above the floor, so in the ordinary case
             * the floor is slightly FARTHER than the quad and this is a no-op. It
             * only bites when something is nearer than the quad — a raised slab
             * (fades) or a column or character in front of it (goes to zero, which
             * is what the depth test used to do correctly). */
            if ( uDepthOn > 0.5 ) {
              vec2 suv = ( vClip.xy / vClip.w ) * 0.5 + 0.5;
              float sd = -poolViewZ( texture2D( tDepth, suv ).x, uCam.x, uCam.y );
              a *= smoothstep( -uSoft, 0.0, sd + vView.z );
            }

            if ( a < 0.004 ) discard;
            gl_FragColor = vec4( 0.0, 0.0, 0.0, clamp( a, 0.0, 0.72 ) );
          }`}),n=new m(e,t);n.name=`nona.heroPool`,n.frustumCulled=!1,n.castShadow=!1,n.receiveShadow=!1,n.renderOrder=-2,n.visible=!1,n.userData.noCSM=!0,n.userData.occluder=!1,n.userData.noOcclude=!0,n.userData.noGBuffer=!0,this.engine.scene.add(n),this.heroPool={mesh:n,mat:t,geo:e}}catch(e){console.warn(`[lighting] hero grounding pool unavailable —`,e?.message??e),this.heroPool=null}}_unhookMaterial(e){try{if(this.csm){let t=this.csm.shaders;t?.has(e)&&t.delete(e)}e.defines&&(delete e.defines.USE_CSM,delete e.defines.CSM_CASCADES,delete e.defines.CSM_FADE,delete e.defines[W],delete e.defines[K]),e.onBeforeCompile=function(){},delete e.userData.__nonaHook,e.needsUpdate=!0}catch{}}_scanScene(){this.enabled&&this.engine.scene.traverse(e=>{if(!e.isMesh&&!e.isInstancedMesh&&!e.isSkinnedMesh&&!e.isBatchedMesh||e.userData?.noCSM)return;let t=e.material;if(t){if(Array.isArray(t))for(let e of t)this.registerMaterial(e);else this.registerMaterial(t)}})}_applySunToLights(){let e=this.sun,t=e.enabled&&e.shadow!==!1;if(this.csm){this.csm.lightDirection.copy(e.dir);for(let n of this.csm.lights)n.color.copy(e.color),n.intensity=e.intensity,n.visible=e.enabled,n.castShadow=t}this.keyLight&&(this.keyLight.color.copy(e.color),this.keyLight.intensity=e.intensity,this.keyLight.visible=e.enabled,this.keyLight.castShadow=t)}_onSkySun(e){e&&(this._skySun=e,this.sun.ownedBySky=!0,this._applySkySun(e))}_applySkySun(e){let t=this.preset,n=t.sun;if(n){if(!n.authored){let t=null;e.dir&&e.dir.isVector3?t=Z.copy(e.dir):e.position&&(t=Z.copy(e.position)),t&&t.lengthSq()>1e-8&&(t.normalize(),t.y>.04&&this.sun.dir.copy(t).multiplyScalar(-1))}this.hemi&&!t.interior&&(e.ambientSky&&this.hemi.color.set(t.hemi.sky).lerp(e.ambientSky,.55),e.ambientGround&&this.hemi.groundColor.set(t.hemi.ground).lerp(e.ambientGround,.45),e.ambientIntensity!==void 0&&(this.hemi.intensity=C(t.hemi.intensity*C(e.ambientIntensity/.6,.65,1.25),0,1.15))),this._applySunToLights()}}_onSkyEnv(e){let t=e?.texture??e?.envMap??(e?.isTexture?e:null);t&&(this._disposeEnv(),this._envOwned=!1,this.engine.scene.environment=t,this.engine.scene.environmentIntensity=this.preset.envIntensity)}_refreshEnvironment(){let e=this.engine,n=e.scene,r=this.preset;if(n.environmentIntensity=r.envIntensity,n.environment&&!this._envOwned)return;let i=e.assets??e.get?.(`assets`);if(i&&typeof i.envMap==`function`){let e=null;try{e=i.envMap({preset:r.biome,biome:r.biome,scenario:r.name,interior:r.interior})}catch{try{e=i.envMap()}catch{}}let t=e?.isTexture?e:e?.texture;if(t?.isTexture){this._disposeEnv(),this._envOwned=!1,n.environment=t;return}}try{let i=this.sun.enabled?this.sun.color:null,a=S(r.env,this.sun.enabled?this.sun.dir:null,i,128,64),o=new t(e.renderer);o.compileEquirectangularShader();let s=o.fromEquirectangular(a);o.dispose(),this._disposeEnv(),this._envRT=s,this._envSrc=a,this._envOwned=!0,n.environment=s.texture}catch(e){console.warn(`[lighting] environment probe failed —`,e)}}_disposeEnv(){if(this._envRT){try{this._envRT.dispose()}catch{}this._envRT=null}if(this._envSrc){try{this._envSrc.dispose()}catch{}this._envSrc=null}}_maybeFog(e){let t=this.engine.scene,n=this.engine.get?.(`sky`),r=this.engine.get?.(`weather`);n&&!n.__dead||r&&!r.__dead?this._fogOwned&&=(t.fog=null,!1):e.fog&&(!t.fog||this._fogOwned)&&(!t.fog||!this._fogOwned?t.fog=new i(e.fog.color,e.fog.near,e.fog.far):(t.fog.color.set(e.fog.color),t.fog.near=e.fog.near,t.fog.far=e.fog.far),this._fogOwned=!0)}_computeFocus(e,t){e.getWorldDirection(X);let n=e.position;if(Math.abs(X.y)>.001){let e=C(-n.y/X.y,0,400);t.copy(n).addScaledVector(X,e)}else t.copy(n).addScaledVector(X,24),t.y=0;Number.isFinite(t.x)&&Number.isFinite(t.z)||t.set(0,0,0)}_updateRim(e){let t=this.preset.rim,n=this.focus,r=Math.atan2(e.position.x-n.x,e.position.z-n.z)+Math.PI,i=Math.abs(t.azimuth-180)*H,a=r-i;if(this.sun.enabled&&i>.001){let e=Math.atan2(-this.sun.dir.x,-this.sun.dir.z),t=t=>Math.abs((t-e+Math.PI*3)%(Math.PI*2)-Math.PI);t(r+i)>t(r-i)&&(a=r+i)}let o=t.elevation*H,s=Math.sin(a)*Math.cos(o),c=Math.sin(o),l=Math.cos(a)*Math.cos(o);this.rim.position.set(n.x+s*34,n.y+c*34+2.2,n.z+l*34),this.rimTarget.position.copy(n),this.rim.updateMatrixWorld(!0),this.rimTarget.updateMatrixWorld(!0);let u=this._rimUniforms;u.nonaRimDir.value.set(s,c,l).normalize();let d=this.rim.color,f=this._heroRim.gain,p=this._heroRim.ceil,m=d.r*.2126+d.g*.7152+d.b*.0722,h=.62,g=Math.max(0,m+(d.r-m)*h),_=Math.max(0,m+(d.g-m)*h),v=Math.max(0,m+(d.b-m)*h),y=f/Math.max(1e-4,g*.2126+_*.7152+v*.0722),b=Math.max(g,_,v,1e-4)*y;b>p&&(y*=p/b),u.nonaRimCol.value.set(g*y,_*y,v*y),u.nonaRimTune.value.set(this._heroRim.pow,this._heroRim.wrap,this._heroRim.ceil,this._heroRim.kick),this.hemi.position.set(n.x,n.y+40,n.z),this._updateHeroPool()}_updateHeroPool(){let e=this.heroPool;if(!e)return;let t=this.engine.get?.(`hero`),n=t&&!t.__dead&&t.failed!==!0?t.position:null;if(!n||!Number.isFinite(n.x)||!Number.isFinite(n.z)){e.mesh.visible=!1;return}e.mesh.visible=!0;let r=this.engine.camera;X.set(n.x-r.position.x,0,n.z-r.position.z);let i=Math.hypot(X.x,X.z),a=this._heroRim.poolBias,o=i>.001?X.x/i*a:0,s=i>.001?X.z/i*a:0;e.mesh.position.set(n.x+o,(Number.isFinite(n.y)?n.y:0)+.035,n.z+s);let c=this.engine.get?.(`terrain`),l=c&&!c.__dead&&c.group?.visible!==!1;if(e.mesh.quaternion.identity(),l&&typeof c.normalAt==`function`)try{c.normalAt(n.x,n.z,X),X.lengthSq()>1e-6&&(X.normalize(),e.mesh.quaternion.setFromUnitVectors(Z.set(0,1,0),X))}catch{}e.mat.uniforms.uPool.value.x=this._heroRim.pool,this._bindPoolDepth(e),e.mesh.updateMatrixWorld(!0)}_bindPoolDepth(e){let t=e.mat.uniforms,n=this.engine.renderPipeline?.gbuffer?.depthTexture??null,r=this.engine.camera;n?(t.tDepth.value=n,t.uDepthOn.value=1,r&&t.uCam.value.set(r.near,r.far),e.mat.depthTest&&(e.mat.depthTest=!1,e.mat.needsUpdate=!0)):t.uDepthOn.value!==0&&(t.tDepth.value=null,t.uDepthOn.value=0,e.mat.depthTest=!0,e.mat.needsUpdate=!0)}_updateProbes(){let e=this.probes;if(!e)return;let t=this.preset;e.recenter(this.focus),this._probeUniforms.nonaProbeMin.value.copy(e.texMin),this._probeUniforms.nonaProbeInvSize.value.copy(e.texInvSize),e.begin(0,0,0);let n=t.bounce,r=this.practicals,i=e.min,a=i.x+e.size.x,o=i.z+e.size.z;for(let t=0;t<r.length;t++){let s=r[t];if(!s.enabled||s.intensity<=0)continue;let c=s.position;if(c.x+s.radius<i.x||c.x-s.radius>a||c.z+s.radius<i.z||c.z-s.radius>o)continue;let l=n*(.32+.68*(1-s._live));e.splat(c,s.color,s.intensity,s.radius,l)}e.commit()}_spawnAutoPracticals(){try{let e=this.engine,t=e.scenario??{},n=this.preset.name,r=e.freshRand?e.freshRand(`lighting:${n}`):e.rand(`lighting:${n}`),i=w(n,t,r),a=e.get?.(`terrain`),o=a&&!a.__dead&&typeof a.heightAt==`function`?(e,t)=>{let n=a.heightAt(e,t);return Number.isFinite(n)?n:0}:null;for(let e of i)e.__auto=!0,o&&Array.isArray(e.position)&&e.position.length>=3&&(e.position[1]+=o(e.position[0],e.position[2])),this._autoSpawned.push(this.addTorch(e))}catch(e){console.warn(`[lighting] default practicals skipped —`,e)}}_clearAutoPracticals(){for(let e of this._autoSpawned)this.removeTorch(e);this._autoSpawned.length=0}};function ee(e,t,n,r){for(let i=1;i<e;i++){let a=(t+(n-t)*(i/e))/n,o=t*(n/t)**+(i/e)/n;r.push(E(a,o,.7))}r.push(1)}export{$ as Lighting};