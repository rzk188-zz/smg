import{At as e,Ct as t,Dt as n,Et as r,It as i,Lt as a,Ot as o,Qt as s,St as c,Tt as l,Zt as u,_t as d,at as f,bt as p,cn as m,dn as h,fn as g,gt as _,ht as v,jt as y,kt as b,ln as x,nn as S,nt as C,ot as w,pt as T,rn as E,rt as ee,sn as D,st as O,tn as te,tt as k,ut as A,vt as ne,wt as j,yt as re,zt as ie}from"./game-DQz0B6jL.js";var ae=6360,oe=6460,se=.00537625,M=256,N=64,P=32,F=192,I=108,ce=Math.log(1.02),L=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`};function le(t,n,r){return new e({label:r,width:t,height:n,format:`rgba16float`,usage:[`sample`,`storage`]})}function ue(){return`
const ATMO_RG: f32 = ${L(ae)};
const ATMO_RT: f32 = ${L(oe)};

struct AtmosphereMedium {
	rayScat: vec3f,
	mieScat: f32,
	extinction: vec3f,
	scattering: vec3f,
};

fn atmosphereMedium( hKm: f32 ) -> AtmosphereMedium {
	let rayDensity = exp( - hKm / 8.0 );
	let mieDensity = exp( - hKm / 1.2 );
	let ozoneDensity = max( 0.0, 1.0 - abs( hKm - 25.0 ) / 15.0 );
	var m: AtmosphereMedium;
	m.rayScat = vec3f( 5.802e-3, 13.558e-3, 33.1e-3 ) * rayDensity * atmosphereParams.rayleighScale;
	m.mieScat = 3.996e-3 * mieDensity * atmosphereParams.mieScale;
	let mieExt = 4.440e-3 * mieDensity * atmosphereParams.mieScale;
	let ozoneAbs = vec3f( 0.650e-3, 1.881e-3, 0.085e-3 ) * ozoneDensity * atmosphereParams.ozoneScale;
	m.extinction = m.rayScat + mieExt + ozoneAbs;
	m.scattering = m.rayScat + m.mieScat;
	return m;
}

// (r, mu) -> transmittance LUT uv
fn atmosphereTransmittanceUV( r: f32, mu: f32 ) -> vec2f {
	let H = sqrt( ATMO_RT * ATMO_RT - ATMO_RG * ATMO_RG );
	let rho = sqrt( max( r * r - ATMO_RG * ATMO_RG, 0.0 ) );
	let disc = r * r * ( mu * mu - 1.0 ) + ATMO_RT * ATMO_RT;
	let d = max( 0.0, - r * mu + sqrt( max( disc, 0.0 ) ) );
	let dMin = ATMO_RT - r;
	let dMax = rho + H;
	let xMu = ( d - dMin ) / ( dMax - dMin );
	let xR = rho / H;
	// unit -> sub-uv
	return vec2f( ( xMu + ${L(.5/M)} ) * ${L(M/257)}, ( xR + ${L(.5/N)} ) * ${L(N/65)} );
}

// nearest positive ray-sphere intersection from ro (km, planet centered), -1 if none
fn atmosphereRaySphereNearest( ro: vec3f, rd: vec3f, radius: f32 ) -> f32 {
	let b = dot( ro, rd );
	let c = dot( ro, ro ) - radius * radius;
	let disc = b * b - c;
	let sq = sqrt( max( disc, 0.0 ) );
	let t0 = - b - sq;
	let t1 = - b + sq;
	return select( select( select( -1.0, t1, t1 > 0.0 ), t0, t0 > 0.0 ), -1.0, disc < 0.0 );
}
`}var de=class{constructor(e=null){this.renderer=e,this.transmittanceLUT=le(M,N,`atmoTransmittance`),this.multiScatLUT=le(P,P,`atmoMultiScat`),this.skyViewLUT=le(F,I,`atmoSkyView`),this.params=new n(`AtmosphereParams`,{rayleighScale:[`f32`,1],mieScale:[`f32`,1],mieG:[`f32`,.8],ozoneScale:[`f32`,1],groundAlbedo:[`vec3f`,new E(.06,.08,.1)],viewHeight:[`f32`,6360.002],sunIlluminance:[`vec3f`,new E(11,11,11)],pad0:[`f32`,0],sunDir:[`vec3f`,new x(.3,.6,-.7).normalize()],pad1:[`f32`,0]},{label:`atmosphere`});let t=this.params.fields;this.rayleighScale=t.rayleighScale,this.mieScale=t.mieScale,this.mieG=t.mieG,this.ozoneScale=t.ozoneScale,this.groundAlbedo=t.groundAlbedo,this.viewHeight=t.viewHeight,this.sunIlluminance=t.sunIlluminance,this.sunDir=t.sunDir,this.irrBuffer=new b({label:`atmoIrr`,count:4,type:`vec4f`}),this.readback=new O({byteLength:48,label:`atmoIrrReadback`}),this.readback.onData=e=>this._onIrradiance(e),this._buildModules(),this._build(),this.needsStatic=!0,this._irrPending=!1,this._irrTimer=0,this.skyIrradiance=null,this.sunTransmittance=null,this.horizon=null,this.onIrradiance=null}_buildModules(){this.coreModule=new j({name:`atmosphereCore`,deps:[t],uniforms:this.params,uniformName:`atmosphereParams`,code:ue()}),this.transmittanceModule=new j({name:`atmosphereTransmittance`,deps:[this.coreModule],bindings:{atmosphereTransmittanceLUT:{texture:this.transmittanceLUT}},code:`
fn atmosphereSampleTransmittance( r: f32, mu: f32 ) -> vec3f {
	return textureSampleLevel( atmosphereTransmittanceLUT, smpLinearClamp, atmosphereTransmittanceUV( r, mu ), 0.0 ).rgb;
}
// Transmittance from the viewer toward direction dir (for sun disk / sun light color).
fn atmosphereTransmittanceToSpace( dir: vec3f ) -> vec3f {
	return atmosphereSampleTransmittance( atmosphereParams.viewHeight, dir.y );
}
`}),this.multiScatModule=new j({name:`atmosphereMultiScat`,deps:[this.coreModule],bindings:{atmosphereMultiScatLUT:{texture:this.multiScatLUT}},code:`
fn atmosphereSampleMultiScat( r: f32, cosSun: f32 ) -> vec3f {
	let uv = vec2f( cosSun * 0.5 + 0.5, ( r - ATMO_RG ) / ( ATMO_RT - ATMO_RG ) );
	let suv = uv * ${L(31/P)} + ${L(.5/P)};
	return textureSampleLevel( atmosphereMultiScatLUT, smpLinearClamp, suv, 0.0 ).rgb;
}
`}),this.module=new j({name:`atmosphere`,deps:[this.transmittanceModule],bindings:{atmosphereSkyViewLUT:{texture:this.skyViewLUT}},code:`
// Sky luminance (no sun disk) for world direction dir (normalized).
fn atmosphereSkyLuminance( dir: vec3f ) -> vec3f {
	let viewH = atmosphereParams.viewHeight;
	let vHorizon = sqrt( max( viewH * viewH - ATMO_RG * ATMO_RG, 0.0 ) );
	let beta = acos( vHorizon / viewH );
	let zenithHorizonAngle = PI - beta;
	let viewZenithAngle = acos( clamp( dir.y, -1.0, 1.0 ) );

	let vCoordA = ( 1.0 - sqrt( max( 1.0 - viewZenithAngle / zenithHorizonAngle, 0.0 ) ) ) * 0.5;
	let vCoordB = sqrt( max( ( viewZenithAngle - zenithHorizonAngle ) / beta, 0.0 ) ) * 0.5 + 0.5;
	let v = select( vCoordB, vCoordA, viewZenithAngle < zenithHorizonAngle );

	// azimuth relative to sun
	let sunH = normalize( vec2f( atmosphereParams.sunDir.x, atmosphereParams.sunDir.z ) + vec2f( 1e-5, 0.0 ) );
	let dirH = normalize( vec2f( dir.x, dir.z ) + vec2f( 1e-5, 0.0 ) );
	let lightViewCos = dot( sunH, dirH );
	let u = sqrt( clamp( lightViewCos * -0.5 + 0.5, 0.0, 1.0 ) );

	let suv = vec2f( u * ${L(191/F)} + ${L(.5/F)}, v * ${L(107/I)} + ${L(.5/I)} );
	return textureSampleLevel( atmosphereSkyViewLUT, smpLinearClamp, suv, 0.0 ).rgb;
}
`})}_build(){this.transmittanceKernel=new A({label:`Atmosphere Transmittance`,modules:[this.coreModule],bindings:{outLUT:{storageTexture:this.transmittanceLUT}},workgroupSize:[8,8,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let px = gid.xy;
	let uv = ( vec2f( px ) + 0.5 ) / vec2f( ${L(M)}, ${L(N)} );
	let xMu = ( uv.x - ${L(.5/M)} ) * ${L(M/255)};
	let xR = ( uv.y - ${L(.5/N)} ) * ${L(N/63)};
	let H = sqrt( ATMO_RT * ATMO_RT - ATMO_RG * ATMO_RG );
	let rho = xR * H;
	let r = sqrt( rho * rho + ATMO_RG * ATMO_RG );
	let dMin = ATMO_RT - r;
	let dMax = rho + H;
	let d = dMin + xMu * ( dMax - dMin );
	let mu = clamp( select( ( H * H - rho * rho - d * d ) / ( 2.0 * r * d ), 1.0, d == 0.0 ), -1.0, 1.0 );

	let ro = vec3f( 0.0, r, 0.0 );
	let rd = vec3f( sqrt( max( 1.0 - mu * mu, 0.0 ) ), mu, 0.0 );
	let tMax = atmosphereRaySphereNearest( ro, rd, ATMO_RT );
	let steps = 40;
	let dt = tMax / f32( steps );
	var od = vec3f( 0.0 );
	for ( var i = 0; i < steps; i++ ) {
		let t = ( f32( i ) + 0.5 ) * dt;
		let p = ro + rd * t;
		let h = length( p ) - ATMO_RG;
		od += atmosphereMedium( h ).extinction * dt;
	}
	textureStore( outLUT, px, vec4f( exp( - od ), 1.0 ) );
}
`}),this.multiScatKernel=new A({label:`Atmosphere MultiScat`,modules:[this.transmittanceModule],bindings:{outLUT:{storageTexture:this.multiScatLUT}},workgroupSize:[8,8,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let px = gid.xy;
	let uv = ( ( vec2f( px ) + 0.5 ) / ${L(P)} - ${L(.5/P)} ) * ${L(P/31)};
	let cosSun = uv.x * 2.0 - 1.0;
	let r = ATMO_RG + clamp( uv.y, 0.001, 0.999 ) * ( ATMO_RT - ATMO_RG );
	let sunDir = normalize( vec3f( 0.0, cosSun, - sqrt( max( 1.0 - cosSun * cosSun, 0.0 ) ) ) );
	let ro = vec3f( 0.0, r, 0.0 );

	var Lsum = vec3f( 0.0 );
	var fmsSum = vec3f( 0.0 );
	const SQ = 8;
	let isoPhase = 1.0 / ( 4.0 * PI );

	for ( var i = 0; i < SQ * SQ; i++ ) {
		let ii = ( f32( i % SQ ) + 0.5 ) / f32( SQ );
		let jj = ( f32( i / SQ ) + 0.5 ) / f32( SQ );
		let theta = ii * 2.0 * PI;
		let phi = acos( 1.0 - jj * 2.0 );
		let rd = vec3f( cos( theta ) * sin( phi ), cos( phi ), sin( theta ) * sin( phi ) );

		let tBottom = atmosphereRaySphereNearest( ro, rd, ATMO_RG );
		let tTop = atmosphereRaySphereNearest( ro, rd, ATMO_RT );
		let hitGround = tBottom > 0.0;
		let tMax = select( tTop, tBottom, hitGround );
		let steps = 20;
		let dt = tMax / f32( steps );
		var throughput = vec3f( 1.0 );
		var L = vec3f( 0.0 );
		var fms = vec3f( 0.0 );

		for ( var s = 0; s < steps; s++ ) {
			let t = ( f32( s ) + 0.3 ) * dt;
			let p = ro + rd * t;
			let pr = length( p );
			let m = atmosphereMedium( pr - ATMO_RG );
			let up = p / pr;
			let cosSunP = dot( up, sunDir );
			let Tsun = atmosphereSampleTransmittance( pr, cosSunP );
			let shadowT = atmosphereRaySphereNearest( p, sunDir, ATMO_RG );
			let earthShadow = select( 1.0, 0.0, shadowT > 0.0 );
			let S = Tsun * earthShadow * m.scattering * isoPhase;
			let Tstep = exp( - m.extinction * dt );
			let ext = max( m.extinction, vec3f( 1e-6 ) );
			L += throughput * ( S - S * Tstep ) / ext;
			fms += throughput * ( m.scattering - m.scattering * Tstep ) / ext;
			throughput *= Tstep;
		}

		if ( hitGround ) {
			let p = ro + rd * tMax;
			let up = normalize( p );
			let cosS = dot( up, sunDir );
			let Tsun = atmosphereSampleTransmittance( ATMO_RG, cosS );
			L += Tsun * throughput * max( cosS, 0.0 ) * atmosphereParams.groundAlbedo / PI;
		}

		Lsum += L * ( 4.0 * PI / f32( SQ * SQ ) );
		fmsSum += fms * ( 4.0 * PI / f32( SQ * SQ ) );
	}

	let Lin = Lsum * isoPhase;
	let fmsAvg = fmsSum * isoPhase;
	let Lms = Lin / ( vec3f( 1.0 ) - fmsAvg );
	textureStore( outLUT, px, vec4f( Lms, 1.0 ) );
}
`}),this.skyViewKernel=new A({label:`Atmosphere SkyView`,modules:[this.transmittanceModule,this.multiScatModule],bindings:{outLUT:{storageTexture:this.skyViewLUT}},workgroupSize:[8,8,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let px = gid.xy;
	if ( px.x >= ${F}u || px.y >= ${I}u ) { return; }
	let uv = ( vec2f( px ) + 0.5 ) / vec2f( ${L(F)}, ${L(I)} );
	let u = ( uv.x - ${L(.5/F)} ) * ${L(F/191)};
	let v = ( uv.y - ${L(.5/I)} ) * ${L(I/107)};

	let viewH = atmosphereParams.viewHeight;
	let vHorizon = sqrt( max( viewH * viewH - ATMO_RG * ATMO_RG, 0.0 ) );
	let beta = acos( vHorizon / viewH );
	let zenithHorizonAngle = PI - beta;

	var vzA = 0.0;
	if ( v < 0.5 ) {
		var c = v * 2.0;
		c = 1.0 - c;
		c = c * c;
		c = 1.0 - c;
		vzA = zenithHorizonAngle * c;
	} else {
		var c = v * 2.0 - 1.0;
		c = c * c;
		vzA = zenithHorizonAngle + beta * c;
	}

	let cosViewZenith = cos( vzA );
	let sinViewZenith = sin( vzA );
	let cu = u * u;
	let lightViewCos = - ( cu * 2.0 - 1.0 );
	let lightViewSin = sqrt( max( 1.0 - lightViewCos * lightViewCos, 0.0 ) );

	// local frame: up = +y, sun azimuth along +x
	let sunCosZ = atmosphereParams.sunDir.y;
	let sunSinZ = sqrt( max( 1.0 - sunCosZ * sunCosZ, 0.0 ) );
	let sunDir = vec3f( sunSinZ, sunCosZ, 0.0 );
	let rd = vec3f( sinViewZenith * lightViewCos, cosViewZenith, sinViewZenith * lightViewSin );
	let ro = vec3f( 0.0, viewH, 0.0 );

	let tBottom = atmosphereRaySphereNearest( ro, rd, ATMO_RG );
	let tTop = atmosphereRaySphereNearest( ro, rd, ATMO_RT );
	let tMax = select( tTop, tBottom, tBottom > 0.0 );
	let steps = 32;
	let cosTheta = dot( rd, sunDir );
	let rayPhase = ${L(3/(16*Math.PI))} * ( cosTheta * cosTheta + 1.0 );
	let g = atmosphereParams.mieG;
	let g2 = g * g;
	// Cornette-Shanks
	let miePhase = ${L(3/(8*Math.PI))} * ( ( 1.0 - g2 ) * ( cosTheta * cosTheta + 1.0 ) )
		/ ( ( g2 + 2.0 ) * pow( max( g2 + 1.0 - g * cosTheta * 2.0, 1e-4 ), 1.5 ) );

	var throughput = vec3f( 1.0 );
	var L = vec3f( 0.0 );

	for ( var i = 0; i < steps; i++ ) {
		// quadratic step distribution
		let t0 = f32( i ) / f32( steps );
		let t1 = ( f32( i ) + 1.0 ) / f32( steps );
		let ta = t0 * t0 * tMax;
		let tb = t1 * t1 * tMax;
		let t = mix( ta, tb, 0.3 );
		let dt = tb - ta;
		let p = ro + rd * t;
		let pr = length( p );
		let m = atmosphereMedium( pr - ATMO_RG );
		let up = p / pr;
		let cosSunP = dot( up, sunDir );
		let Tsun = atmosphereSampleTransmittance( pr, cosSunP );
		let shadowT = atmosphereRaySphereNearest( p, sunDir, ATMO_RG );
		let earthShadow = select( 1.0, 0.0, shadowT > 0.0 );
		let ms = atmosphereSampleMultiScat( pr, cosSunP );
		let phaseScat = m.rayScat * rayPhase + vec3f( m.mieScat * miePhase );
		let S = Tsun * earthShadow * phaseScat + ms * m.scattering;
		let Tstep = exp( - m.extinction * dt );
		let ext = max( m.extinction, vec3f( 1e-6 ) );
		L += throughput * ( S - S * Tstep ) / ext;
		throughput *= Tstep;
	}

	textureStore( outLUT, px, vec4f( L * atmosphereParams.sunIlluminance, 1.0 ) );
}
`}),this.irradianceKernel=new A({label:`Atmosphere Irradiance`,modules:[this.module],bindings:{irr:{storage:this.irrBuffer,access:`read_write`}},workgroupSize:[1,1,1],code:`
@compute @workgroup_size( 1 )
fn main() {
	var sum = vec3f( 0.0 );
	const N = 16;
	for ( var i = 0; i < N * N; i++ ) {
		let a = ( f32( i % N ) + 0.5 ) / f32( N );
		let b = ( f32( i / N ) + 0.5 ) / f32( N );
		// cosine-weighted hemisphere
		let r = sqrt( b );
		let phi = a * 2.0 * PI;
		let dir = vec3f( r * cos( phi ), sqrt( max( 1.0 - b, 0.0 ) ), r * sin( phi ) );
		sum += atmosphereSkyLuminance( dir );
	}
	// E = PI * mean(L) for cosine-weighted samples; store E/PI (radiance-equivalent irradiance)
	irr[ 0 ] = vec4f( sum / f32( N * N ), 1.0 );
	// sun transmittance at sea level for the current sun direction
	let Ts = atmosphereSampleTransmittance( ATMO_RG + 0.001, atmosphereParams.sunDir.y );
	irr[ 1 ] = vec4f( Ts, 1.0 );
	// horizon color (average around the horizon)
	var hs = vec3f( 0.0 );
	for ( var i = 0; i < 16; i++ ) {
		let phi = f32( i ) * ( 2.0 * PI / 16.0 );
		hs += atmosphereSkyLuminance( normalize( vec3f( cos( phi ), 0.03, sin( phi ) ) ) );
	}
	irr[ 2 ] = vec4f( hs / 16.0, 1.0 );
}
`})}update(e,t){let n=Math.max(.5,t+.5),r=n<100?Math.round(n/2)*2:Math.exp(Math.round(Math.log(n)/ce)*ce);this.viewHeight.value=ae+Math.max(.001,r/1e3);let i=!1;this.needsStatic&&(this.needsStatic=!1,i=!0,this.transmittanceKernel.dispatch([M/8,N/8,1]),this.multiScatKernel.dispatch([P/8,P/8,1])),this.params._pack();let a=this.params.u32,o=this._svLast||=new Uint32Array(a.length);for(let e=0;e<a.length&&!i;e++)i=a[e]!==o[e];(i||!this._svValid)&&(o.set(a),this._svValid=!0,this.skyViewKernel.dispatch([F/8,Math.ceil(I/8),1])),this._irrTimer-=e,this._irrTimer<=0&&!this._irrPending&&(this._irrTimer=.25,this.irradianceKernel.dispatch(1),this.readback.request(this.irrBuffer)&&(this._irrPending=!0))}_onIrradiance(e){let t=new Float32Array(e);this.skyIrradiance=[t[0],t[1],t[2]],this.sunTransmittance=[t[4],t[5],t[6]],this.horizon=[t[8],t[9],t[10]],this._irrPending=!1,this.onIrradiance&&this.onIrradiance(this)}invalidate(){this.needsStatic=!0,this._svValid=!1}},fe=160,pe=.1,me=new x(.3,.2,1).normalize(),he=.08,R=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},ge=class{constructor(e){this.atmosphere=e,this.clouds=null,this.params=new n(`SkyParams`,{moonDir:[`vec3f`,new x(-.3,.5,.8).normalize()],sunDiskIntensity:[`f32`,1],starIntensity:[`f32`,0]},{label:`sky`}),this.sunDiskIntensity=this.params.fields.sunDiskIntensity,this.moonDir=this.params.fields.moonDir,this.starIntensity=this.params.fields.starIntensity,this._module=null,this._background=null}get module(){return this._module||=this._buildModule(),this._module}_buildModule(){let e=this.clouds,n=[t,this.atmosphere.module];e&&n.push(e.module);let r=t=>e?`let c = ${t}( dir );\n\treturn base * c.a + c.rgb;`:`return base;`;return new j({name:`sky`,deps:n,uniforms:this.params,uniformName:`skyParams`,code:`
// hash without sine (D. Hoskins): keeps full precision for large integer coordinates
fn skyHash13( p: vec3f ) -> f32 {
	var p3 = fract( p * vec3f( 0.1031, 0.1030, 0.0973 ) );
	p3 += dot( p3, p3.yzx + 33.33 );
	return fract( ( p3.x + p3.y ) * p3.z );
}

// Sun disk radiance along dir (already includes atmospheric transmittance).
fn skySunDisk( dir: vec3f ) -> vec3f {
	let cosA = dot( dir, atmosphereParams.sunDir ); // the real sun (frame.sunDir is the moon at night)
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let r = ang / ${R(se)};
	let mask = smoothstep( 1.0, 0.9, r );
	let mu = sqrt( max( 1.0 - r * r, 0.0 ) );
	let limb = 1.0 - 0.6 * ( 1.0 - mu );
	let T = atmosphereTransmittanceToSpace( dir );
	// physically the disk radiance is E / solid angle (~1.6e5); clamp for fp16 targets
	return T * mask * limb * 2500.0 * skyParams.sunDiskIntensity * smoothstep( -0.02, 0.0, dir.y );
}

// Stars: one candidate per cell of a cube-face grid, jittered inside it, with a power law
// magnitude distribution (few bright stars, many faint ones), denser along the Milky Way. They
// come out after civil twilight: the brightest first, the faintest once the sky is fully dark.
fn skyStars( dir: vec3f ) -> vec3f {
	// cube face coordinates
	let a = abs( dir );
	let onX = a.x > a.y && a.x > a.z;
	let onY = a.y > a.z;
	let face = select( select( sign( dir.z ) + 8.0, sign( dir.y ) + 5.0, onY ), sign( dir.x ) + 2.0, onX );
	let uv = select( select( dir.xy / a.z, dir.xz / a.y, onY ), dir.yz / a.x, onX ) * ${R(fe)};
	let cell = vec3f( floor( uv ), face );
	let h = skyHash13( cell );
	let bx = dot( dir, vec3f( ${R(me.x)}, ${R(me.y)}, ${R(me.z)} ) ) * 4.0;
	let band = exp( - bx * bx );
	// the cell holds a star with probability P (higher along the Milky Way); an independent
	// uniform u ranks its brightness: N( < m ) ~ 10^( m / 2 ), brightest about magnitude -1
	let has = h < band * 0.035 + 0.025;
	let uc = max( skyHash13( cell + 7.7 ), 2e-4 );
	let m = log2( uc ) * 0.602 + 6.5;
	// limiting magnitude: -1 when the sun is 6 deg below the horizon, 6.5 below 16 deg
	let dark = 1.0 - smoothstep( -0.28, -0.1, atmosphereParams.sunDir.y );
	let vis = smoothstep( m - 0.6, m + 0.6, dark * 7.5 - 1.0 ) * select( 0.0, 1.0, has );
	// angular distance to the star (isotropic whatever the cube face distortion), in cells
	let sp = ( floor( uv ) + vec2f( skyHash13( cell + 3.1 ), skyHash13( cell + 5.7 ) ) * 0.4 + 0.3 ) / ${R(fe)};
	let sdir = normalize( select( select( vec3f( sp, sign( dir.z ) ), vec3f( sp.x, sign( dir.y ), sp.y ), onY ), vec3f( sign( dir.x ), sp ), onX ) );
	let d = length( dir - sdir ) * ${R(fe)};
	// flux relative to a magnitude 6.5 star; bright stars look bigger (glare), not just clipped
	let flux = pow( uc, -0.8 );
	let size = log2( flux ) * 0.08 + 1.0;
	let psf = exp( d * d / ( size * size ) * ${R(-.5/(pe*pe))} ) / ( size * size );
	// subtle scintillation, stronger low in the sky
	let tw = sin( frame.time * ( skyHash13( cell + 13.3 ) * 9.0 + 5.0 ) + h * 60.0 ) * mix( 0.18, 0.06, sat( dir.y * 2.0 ) ) + 1.0;
	let col = mix( vec3f( 1.0, 0.8, 0.6 ), vec3f( 0.75, 0.85, 1.0 ), skyHash13( cell + 17.0 ) ) * 0.5 + 0.5;
	let star = col * ( psf * flux * vis * tw * 0.0075 );
	// diffuse glow of the Milky Way
	let glow = vec3f( 0.55, 0.6, 0.75 ) * ( band * dark * 0.0035 );
	// atmospheric extinction toward the horizon
	return ( star + glow ) * skyParams.starIntensity * smoothstep( 0.0, 0.2, dir.y );
}

fn skyMoon( dir: vec3f ) -> vec3f {
	let cosA = dot( dir, skyParams.moonDir );
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let r = ang / 0.0048;
	let mask = smoothstep( 1.0, 0.92, r );
	return vec3f( 0.9, 0.92, 1.0 ) * mask * 3.0 * skyParams.starIntensity * smoothstep( -0.02, 0.02, dir.y );
}

// Faint blue-grey moonlit sky (a little brighter toward the horizon) and the moon's aureole.
// Physically dim: about the level of the app's night ambient light.
fn skyMoonSky( dir: vec3f ) -> vec3f {
	let cosA = dot( dir, skyParams.moonDir );
	let ang = acos( clamp( cosA, -1.0, 1.0 ) );
	let aureole = exp( ang * -14.0 ) * 2.4 + exp( ang * -2.5 ) * 0.9;
	let grad = mix( 1.7, 1.0, sat( dir.y * 3.0 ) );
	let up = smoothstep( -0.05, 0.15, skyParams.moonDir.y );
	return vec3f( 0.005, 0.0068, 0.0105 ) * ( grad + aureole ) * frame.night * up;
}

// Everything behind the clouds except the sun and moon disks. The night terms are only
// evaluated at night (uniform branch).
fn skyBackground( dir: vec3f, starK: f32 ) -> vec3f {
	var L = atmosphereSkyLuminance( dir );
	if ( skyParams.starIntensity > 0.001 ) {
		L += skyMoonSky( dir ) + skyStars( dir ) * starK;
	}
	return L;
}

// Full sky radiance for a direction (no clouds).
fn skyRadiance( dir: vec3f, withSun: bool ) -> vec3f {
	var L = skyBackground( dir, 1.0 ) + skyMoon( dir );
	if ( withSun ) { L += skySunDisk( dir ); }
	return L;
}

// Sky with clouds composited (low resolution cloud panorama). withSun = false (environment
// map): no sun or moon disk, the key light is lit directly.
fn skyRadianceWithClouds( dir: vec3f, withSun: bool ) -> vec3f {
	var base: vec3f;
	if ( withSun ) { base = skyBackground( dir, 1.0 ) + skyMoon( dir ) + skySunDisk( dir ); }
	else { base = skyBackground( dir, ${R(he)} ); }
	${r(`cloudsSample`)}
}

// Water reflections: no moon disk (the water's specular lobe reflects the key light) and only a
// trace of the stars, which rough water would spread into flickering sparkles.
fn skyReflectionRadiance( dir: vec3f ) -> vec3f {
	let base = skyBackground( dir, ${R(he)} );
	${r(`cloudsSample`)}
}

// Main view background: full resolution clouds for the camera's view (the sun's disc behind them
// with cloudsSunTransmittance: no sun through the cut-off remainder of thick cloud)
fn skyViewRadiance( dir: vec3f ) -> vec3f {
	let base = skyBackground( dir, 1.0 ) + skyMoon( dir );
	let sun = skySunDisk( dir );
	${e?`let c = cloudsSampleView( dir );
	return base * c.a + sun * cloudsSunTransmittance( c.a ) + c.rgb;`:`return base + sun;`}
}
`})}get background(){if(!this._background){let e=new f({label:`sky background`,modules:[this.module],colorFormats:ee,depthFormat:k,depthCompare:`equal`,depthWrite:!1,depth:0,code:`
struct SkyOut {
	@location( 0 ) color: vec4f,
	@location( 1 ) velocity: vec4f,
	@location( 2 ) mask: vec4f,
};
@fragment fn fs( in: FSIn ) -> SkyOut {
	let uv = in.pos.xy * frame.invResolution;
	let dir = viewRay( uv );
	var o: SkyOut;
	o.color = vec4f( skyViewRadiance( dir ), 1.0 );
	// a direction at infinity: only the camera rotation moves it
	let c = frame.viewProjNoJitter * vec4f( dir, 0.0 );
	let p = frame.prevViewProjNoJitter * vec4f( dir, 0.0 );
	let cur = c.xy / max( abs( c.w ), 1e-6 ) * sign( c.w );
	let prev = p.xy / max( abs( p.w ), 1e-6 ) * sign( p.w );
	o.velocity = vec4f( select( vec2f( 0.0 ), ( cur - prev ) * vec2f( 0.5, -0.5 ), c.w > 1e-6 && p.w > 1e-6 ), 0.0, 1.0 );
	o.mask = vec4f( 0.0 );
	return o;
}
`});this._background={pass:e,draw:t=>e.draw(t)}}return this._background}backgroundNode(){return this.background}};function _e(e,t=24,n=6,r=new x){let i=g.degToRad(t),a=g.degToRad(n),o=g.degToRad((e-12)*15),s=-Math.cos(a)*Math.sin(o),c=Math.cos(i)*Math.sin(a)-Math.sin(i)*Math.cos(a)*Math.cos(o),l=Math.sin(i)*Math.sin(a)+Math.cos(i)*Math.cos(a)*Math.cos(o);return r.set(s,l,-c).normalize()}var z=Math.PI,ve=636e4,B=32768,V=512,H=256,ye=16,be=24,xe=128,Se=2048,Ce=.12,we=15,Te=2500,Ee=9e3,De=64,Oe=1e3,ke=.48,Ae=Oe/4,je=3.7,Me=Ae/je,Ne=1024,Pe=320,Fe=256,Ie=409600,U=1024,Le=4e4,Re=256,ze=3e4,Be=2.6,Ve=[0,10,2,8,5,15,7,13,1,11,3,9,4,14,6,12],He=4,Ue=.75,W=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},We=`
fn clMod( x: f32, y: f32 ) -> f32 { return x - y * floor( x / y ); }
fn clMod2( x: vec2f, y: vec2f ) -> vec2f { return x - y * floor( x / y ); }
fn clMod3( x: vec3f, y: f32 ) -> vec3f { return x - y * floor( x / y ); }
fn clHash3( p: vec3f ) -> f32 { return fract( sin( dot( p, vec3f( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
fn clHash2( p: vec2f ) -> f32 { return fract( sin( dot( p, vec2f( 127.1, 311.7 ) ) ) * 43758.5453 ); }

// tileable 3D worley (F1) with cells cells per unit
fn clWorley3( p: vec3f, cells: f32 ) -> f32 {
	let q = p * cells;
	let ip = floor( q );
	let fp = fract( q );
	var d = 1e3;
	for ( var z = -1; z <= 1; z++ ) { for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let o = vec3f( f32( x ), f32( y ), f32( z ) );
		let cell = clMod3( ip + o, cells );
		let h = vec3f( clHash3( cell ), clHash3( cell + 19.7 ), clHash3( cell + 41.3 ) );
		d = min( d, length( o + h - fp ) );
	} } }
	return d;
}

// tileable 3D gradient (perlin) noise, about -1..1
fn clGrad3( i: vec3f, f: vec3f, o: vec3f, cells: f32 ) -> f32 {
	let c = clMod3( i + o, cells );
	let gv = vec3f( clHash3( c ), clHash3( c + 13.1 ), clHash3( c + 27.7 ) ) * 2.0 - 1.0;
	return dot( gv, f - o );
}
fn clGnoise( p: vec3f, cells: f32 ) -> f32 {
	let q = p * cells;
	let i = floor( q );
	let f = fract( q );
	let u = f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // (sic: the original's fade, f^2 not f^3)
	let x00 = mix( clGrad3( i, f, vec3f( 0.0, 0.0, 0.0 ), cells ), clGrad3( i, f, vec3f( 1.0, 0.0, 0.0 ), cells ), u.x );
	let x10 = mix( clGrad3( i, f, vec3f( 0.0, 1.0, 0.0 ), cells ), clGrad3( i, f, vec3f( 1.0, 1.0, 0.0 ), cells ), u.x );
	let x01 = mix( clGrad3( i, f, vec3f( 0.0, 0.0, 1.0 ), cells ), clGrad3( i, f, vec3f( 1.0, 0.0, 1.0 ), cells ), u.x );
	let x11 = mix( clGrad3( i, f, vec3f( 0.0, 1.0, 1.0 ), cells ), clGrad3( i, f, vec3f( 1.0, 1.0, 1.0 ), cells ), u.x );
	return mix( mix( x00, x10, u.y ), mix( x01, x11, u.y ), u.z );
}

// billows: inverted worley fbm (1 at the feature points)
fn clBillows( p: vec3f, c: f32 ) -> f32 { return 1.0 - ( clWorley3( p, c ) * 0.625 + clWorley3( p, c * 2.0 ) * 0.25 + clWorley3( p, c * 4.0 ) * 0.125 ); }
fn clPerlinFbm( p: vec3f, c: f32 ) -> f32 { return clGnoise( p, c ) * 0.5 + clGnoise( p, c * 2.0 ) * 0.25 + clGnoise( p, c * 4.0 ) * 0.125; }

fn clVh( i: vec2f, o: vec2f, cells: vec2f ) -> f32 { return clHash2( clMod2( i + o, cells ) ); }
fn clVnoise2( p: vec2f, cells: vec2f ) -> f32 {
	let q = p * cells;
	let i = floor( q );
	let f = fract( q );
	let u = f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // (sic: the original's fade, f^2 not f^3)
	return mix( mix( clVh( i, vec2f( 0.0, 0.0 ), cells ), clVh( i, vec2f( 1.0, 0.0 ), cells ), u.x ),
		mix( clVh( i, vec2f( 0.0, 1.0 ), cells ), clVh( i, vec2f( 1.0, 1.0 ), cells ), u.x ), u.y );
}

fn clGh( i: vec2f, f: vec2f, o: vec2f, cells: vec2f ) -> f32 {
	let c = clMod2( i + o, cells );
	let a = clHash2( c ) * ${W(2*z)};
	return dot( vec2f( cos( a ), sin( a ) ), f - o );
}
fn clGnoise2( p: vec2f, cells: vec2f ) -> f32 {
	let q = p * cells;
	let i = floor( q );
	let f = fract( q );
	let u = f * f * ( f * ( f * 6.0 - 15.0 ) + 10.0 ); // (sic: the original's fade, f^2 not f^3)
	return mix( mix( clGh( i, f, vec2f( 0.0, 0.0 ), cells ), clGh( i, f, vec2f( 1.0, 0.0 ), cells ), u.x ),
		mix( clGh( i, f, vec2f( 0.0, 1.0 ), cells ), clGh( i, f, vec2f( 1.0, 1.0 ), cells ), u.x ), u.y );
}
// gradient noise fbm remapped to about 0..1 (smoother than value noise, no grid artefacts)
fn clGfbm( p: vec2f, cells: vec2f, seed: f32 ) -> f32 {
	return ( clGnoise2( p + seed, cells ) * 0.55 + clGnoise2( p + seed * 1.7, cells * 2.0 ) * 0.3 + clGnoise2( p + seed * 2.3, cells * 4.0 ) * 0.15 ) * 1.6 + 0.5;
}
`;function Ge(e){let t=Math.cos(e),n=Math.sin(e),r=e+.6;return`
const CL_EARTH_R: f32 = ${W(ve)};
const CL_TILE: f32 = ${W(B)};
const CL_D_MEAN: f32 = ${W(ke)};
const CL_EDGE: f32 = ${W(we)};
const CL_AP_DIST: f32 = ${W(ze)};
const CL_MS: f32 = ${W(Be)};
// weather map lookups are rotated so cloud streets line up with the (initial) wind
const CL_C: f32 = ${W(t)};
const CL_S: f32 = ${W(n)};
// frame of the upper wind (veered from the trades)
const CL_HC: f32 = ${W(Math.cos(r))};
const CL_HS: f32 = ${W(Math.sin(r))};

// top of a cloud column (fraction of the layer) from the cell profile (0..1), the cell's top and
// the turret noise: broad rounded domes, uneven
fn clSmallTop( cs: f32, top: f32, lump: f32 ) -> f32 { return top * pow( cs, 0.42 ) * ( lump * 0.8 + 0.65 ); }
fn clBigTop( cb: f32, lump: f32 ) -> f32 { return pow( cb, 0.6 ) * ( lump * 0.35 + 0.7 ); }
fn clCreaseOf( x: f32 ) -> f32 { return smoothstep( 0.42, 0.64, x ); }
// erosion grows with the height in the cloud: flat, dense bases, billowy tops; the undersides use the
// inverted field (wisps instead of lumps)
fn clErosionAmount( b: vec4f ) -> f32 { return mix( 0.25, 1.0, smoothstep( 0.05, 0.6, b.y ) ); }
fn clErosionField( F: f32, b: vec4f ) -> f32 { return mix( 1.0 - F, F, smoothstep( 0.0, 0.08, b.y ) ); }
// erosion only eats the outer shell of the base shape (Nubis remap): the dense core keeps no holes
fn clEroded( b: vec4f, crease: f32 ) -> f32 { return sat( ( b.x - crease * clErosionAmount( b ) * sat( 1.0 - b.x * 0.9 ) - 0.012 ) * CL_EDGE ); }
// density with every detail octave at its mean (reflections, shadows, deep light samples): the same
// cloud as the detailed one, seen through a coarse filter
fn clMeanCrease( b: vec4f ) -> f32 { return clCreaseOf( clErosionField( CL_D_MEAN, b ) ); }
fn clMeanDensity( b: vec4f ) -> f32 { return clEroded( b, clMeanCrease( b ) ); }
// layer a (in-scattered radiance, transmittance) in front of layer b
fn clOver( a: vec4f, b: vec4f ) -> vec4f { return vec4f( a.rgb + b.rgb * a.a, a.a * b.a ); }
// Henyey-Greenstein phase
fn clPhaseHG( c: f32, g: f32 ) -> f32 { return ( ( 1.0 - g * g ) / ( 4.0 * PI ) ) / pow( max( 1.0 + g * g - c * 2.0 * g, 1e-4 ), 1.5 ); }

// distance along rd from a point at height camY (on the planet axis) to the sphere at altitude H
// (camera below it). Stable form: |oc|^2 - R^2 = (camY - H)(2Re + camY + H)
fn cloudsShell( camY: f32, rd: vec3f, H: f32 ) -> f32 {
	let b = rd.y * ( camY + CL_EARTH_R );
	let cc = ( camY - H ) * ( camY + H + 2.0 * CL_EARTH_R );
	let disc = b * b - cc;
	return - b + sqrt( max( disc, 0.0 ) );
}

// camera frame projection: direction -> uv (y down) of a camera given by its basis and frustum tangents
fn cloudsProject( d: vec3f, right: vec3f, up: vec3f, fwd: vec3f, tanv: vec2f ) -> vec2f {
	let z = max( dot( d, fwd ), 1e-4 );
	let ndc = vec2f( dot( d, right ), dot( d, up ) ) / ( tanv * z );
	return vec2f( ndc.x * 0.5 + 0.5, 0.5 - ndc.y * 0.5 );
}
`}function Ke(e,t){return`
fn ${e}( uv: vec2f, size: vec2f ) -> vec4f {
	let sp = uv * size;
	let tp1 = floor( sp - 0.5 ) + 0.5;
	let f = sp - tp1;
	let w0 = f * ( f * ( f * -0.5 + 1.0 ) - 0.5 );
	let w1 = f * f * ( f * 1.5 - 2.5 ) + 1.0;
	let w2 = f * ( f * ( f * -1.5 + 2.0 ) + 0.5 );
	let w3 = f * f * ( f * 0.5 - 0.5 );
	let w12 = w1 + w2;
	let tc0 = ( tp1 - 1.0 ) / size;
	let tc3 = ( tp1 + 2.0 ) / size;
	let tc12 = ( tp1 + w2 / w12 ) / size;
	let a = w12.x * w0.y; let b = w0.x * w12.y; let cc = w12.x * w12.y; let d = w3.x * w12.y; let e = w12.x * w3.y;
	let sum = textureSampleLevel( ${t}, smpLinearClamp, vec2f( tc12.x, tc0.y ), 0.0 ) * a
		+ textureSampleLevel( ${t}, smpLinearClamp, vec2f( tc0.x, tc12.y ), 0.0 ) * b
		+ textureSampleLevel( ${t}, smpLinearClamp, vec2f( tc12.x, tc12.y ), 0.0 ) * cc
		+ textureSampleLevel( ${t}, smpLinearClamp, vec2f( tc3.x, tc12.y ), 0.0 ) * d
		+ textureSampleLevel( ${t}, smpLinearClamp, vec2f( tc12.x, tc3.y ), 0.0 ) * e;
	return sum / ( a + b + cc + d + e );
}
`}var qe=class{constructor(e,t){this.renderer=e,this.atmosphere=t;let r=new h().copy(_.windDir.value).normalize().multiplyScalar(12);this.params=new n(`CloudsParams`,{coverage:[`f32`,.45],densityScale:[`f32`,.07],bottom:[`f32`,750],top:[`f32`,2400],wind:[`vec2f`,r],offset:[`vec2f`,new h],shadowCenter:[`vec2f`,new h],shadowSize:[`f32`,8e3],shadowStrength:[`f32`,.85],cirrus:[`f32`,.5],cirrusAlt:[`f32`,9e3],camY:[`f32`,1],horizonY:[`f32`,-.001],nOrigin:[`vec2f`,new h],wOrigin:[`vec2f`,new h],camXZ:[`vec2f`,new h],hOffset:[`vec2f`,new h],windN:[`vec2f`,new h(1,0)],viewSize:[`vec2f`,new h(4,4)],traceSize:[`vec2f`,new h(1,1)],displayH:[`f32`,4],viewValid:[`f32`,0],sdfCoverage:[`f32`,0],shadowPhase:[`f32`,0],panoSlot:[`vec2f`,new h],camRight:[`vec3f`,new x(1,0,0)],camUp:[`vec3f`,new x(0,1,0)],camFwd:[`vec3f`,new x(0,0,-1)],camTan:[`vec2f`,new h(1,1)],viewRight:[`vec3f`,new x(1,0,0)],viewUp:[`vec3f`,new x(0,1,0)],viewFwd:[`vec3f`,new x(0,0,-1)],viewTan:[`vec2f`,new h(1,1)]},{label:`clouds`});let i=this.params.fields;this.coverage=i.coverage,this.densityScale=i.densityScale,this.bottom=i.bottom,this.top=i.top,this.wind=i.wind,this.offset=i.offset,this.shadowCenter=i.shadowCenter,this.shadowSize=i.shadowSize,this.shadowStrength=i.shadowStrength,this.cirrus=i.cirrus,this.cirrusAlt=i.cirrusAlt,this.camY=i.camY,this.nOrigin=i.nOrigin,this.wOrigin=i.wOrigin,this.camXZ=i.camXZ,this.hOffset=i.hOffset,this.horizonY=i.horizonY,this.windN=i.windN,this.viewSize=i.viewSize,this.displayH=i.displayH,this.traceSize=i.traceSize,this.viewValid=i.viewValid,this.sdfCoverage=i.sdfCoverage,this.shadowPhase=i.shadowPhase,this.panoSlot=i.panoSlot,this.cam={right:i.camRight,up:i.camUp,fwd:i.camFwd,tan:i.camTan},this.viewCam={right:i.viewRight,up:i.viewUp,fwd:i.viewFwd,tan:i.viewTan},this.prev={right:{value:new x(1,0,0)},up:{value:new x(0,1,0)},fwd:{value:new x(0,0,-1)},tan:{value:new h(1,1)}},this.camDelta={value:new x},this.camDeltaHi={value:new x},this.historyValid={value:0},this.minAlpha={value:.12},this.rebuildK={value:-1},this.slot={value:new h},this.subPixel={value:new h},this.frameNoise={value:0};let a=this.wind.value;this._rot=Math.atan2(a.y,a.x),this._offsetW=new h,this._offsetH=new h,this._makeNoise(),this._makeTargets(),this._buildModules(),this._buildKernels(),this._generateNoise(),this.frame=0,this.panoWarm=1,this.resolutionScale=1,this.outputSize=null,this._prevCam=new x,this._prevSun=new x,this._hasPrev=!1,this._rebuild=0,this._since=0,this._traces=0,this._pp=0,this._traceIndex=0}_makeNoise(){let t=(t,n)=>new e({label:n,width:t,height:t,depth:t,dimension:`3d`,format:`rgba8unorm`,usage:[`sample`,`storage`]});this.shapeTex=t(xe,`cloudShape`),this.detailTex=t(De,`cloudDetail`),this.weatherTex=new e({label:`cloudWeather`,width:V,height:V,format:`rgba8unorm`,usage:[`sample`,`storage`]}),this.synTex=new e({label:`cloudSynoptic`,width:Fe,height:Fe,format:`rgba8unorm`,usage:[`sample`,`storage`]}),this.fibTex=new e({label:`cloudFibres`,width:U,height:U,format:`rgba8unorm`,mips:!0,usage:[`sample`,`storage`,`render`]}),this.auxTex=new e({label:`cloudFibreFlow`,width:U,height:U,format:`rgba16float`,usage:[`sample`,`storage`]})}_generateNoise(){let e=this._noiseKernels;e.syn.dispatch([Fe/8,Fe/8,1]),e.aux.dispatch([U/8,U/8,1]),e.fib.dispatch([U/8,U/8,1]),w(this.fibTex),e.shape.dispatch([xe/4,xe/4,xe/4]),e.detail.dispatch([De/4,De/4,De/4]),e.weather.dispatch([V/8,V/8,1])}_makeTargets(){let t=(t,n,r)=>new e({label:r,width:t,height:n,format:`rgba16float`,usage:[`sample`,`storage`,`copySrc`]});this.panorama=t(Ne,Pe,`cloudPanorama`),this.shadowMap=t(Re,Re,`cloudShadow`);let n=t=>new e({label:t,width:H,height:H,depth:ye,dimension:`3d`,format:`rgba8unorm`,usage:[`sample`,`storage`]});this.sdfA=n(`cloudSdfA`),this.sdfB=n(`cloudSdfB`),this.sdfTex=n(`cloudSdf`),this.traceTex=t(1,1,`cloudTrace`),this.traceDepth=t(1,1,`cloudTraceDepth`),this.highTrace=t(1,1,`cloudHighTrace`),this.motionTex=t(1,1,`cloudMotion`),this.boxMin=t(1,1,`cloudBoxMin`),this.boxMax=t(1,1,`cloudBoxMax`),this.history=[t(4,4,`cloudViewA`),t(4,4,`cloudViewB`)],this.viewTex=this.history[0],this._w=0,this._h=0}_buildModules(){let e=this.atmosphere,n=new j({name:`cloudsHelpers`,deps:[t],code:Ge(this._rot)});this.helpersModule=n,this.coreModule=new j({name:`cloudsCore`,deps:[t,e.module,n],uniforms:this.params,uniformName:`cloudsParams`,bindings:{cloudsWeatherTex:{texture:this.weatherTex},cloudsShapeTex:{texture:this.shapeTex},cloudsDetailTex:{texture:this.detailTex},cloudsSdfTex:{texture:this.sdfTex},cloudsSynTex:{texture:this.synTex},cloudsFibTex:{texture:this.fibTex}},code:`
// weather space (rotated so cloud streets follow the wind) uv of a camera relative position
fn cloudsWeatherUV( pxz: vec2f ) -> vec2f {
	return ( vec2f( pxz.x * CL_C + pxz.y * CL_S, pxz.y * CL_C - pxz.x * CL_S ) + cloudsParams.wOrigin ) / CL_TILE;
}

// x: cell profile (after the coverage control), y: top of this column (fraction of the layer).
// pxz: camera relative; big cells and towers are only allowed far from the island (origin)
fn cloudsWeather( pxz: vec2f ) -> vec2f {
	let w = textureSampleLevel( cloudsWeatherTex, smpLinearRepeat, cloudsWeatherUV( pxz ), 0.0 );
	let thr = 1.0 - cloudsParams.coverage * 1.3;
	let far = smoothstep( ${W(Te)}, ${W(Ee)}, length( pxz + cloudsParams.camXZ ) );
	// cells too weak to hold more than a scrap of cloud are dropped (no scattered specks)
	let cs = sat( ( ( w.x - thr ) / max( 1.0 - thr, 0.05 ) - 0.08 ) * 1.09 );
	let cb = sat( ( ( w.w * far - thr ) / max( 1.0 - thr, 0.05 ) - 0.08 ) * 1.09 );
	return vec2f( max( cs, cb ), max( clSmallTop( cs, w.y, w.z ), clBigTop( cb, w.z ) ) );
}

// distance (m) that is certainly free of cloud around p (0 near clouds). Nearest lookup of the distance
// field: x / y repeat (the field tiles), z clamped to the layer
fn cloudsSkip( p: vec3f ) -> f32 {
	let alt = p.y + ( p.x * p.x + p.z * p.z ) / ${W(2*ve)};
	let H = cloudsParams.top - cloudsParams.bottom;
	let uvw = vec3f( fract( cloudsWeatherUV( p.xz ) ), sat( ( alt - cloudsParams.bottom ) / H ) );
	let ix = vec3i( min( vec3f( floor( uvw * vec3f( ${W(H)}, ${W(H)}, ${W(ye)} ) ) ), vec3f( ${W(255)}, ${W(255)}, ${W(15)} ) ) );
	let d = textureLoad( cloudsSdfTex, ix, 0 ).x * 255.0;
	return max( d - 1.0, 0.0 ) * min( H / ${W(ye)}, ${W(B/H)} );
}

// base shape. p: camera relative (sheared) position, w: weather
// returns vec4( raw shape value, height inside the cloud 0..1, swirl xy ); density = ramp( x )
fn cloudsBase( p: vec3f, w: vec2f ) -> vec4f {
	let alt = p.y + ( p.x * p.x + p.z * p.z ) / ${W(2*ve)};
	let hL = ( alt - cloudsParams.bottom ) / ( cloudsParams.top - cloudsParams.bottom );
	let np = p.xz + cloudsParams.nOrigin;
	let n = textureSampleLevel( cloudsShapeTex, smpLinearRepeat, vec3f( np.x, alt * 1.4, np.y ) / ${W(Se)}, 0.0 );
	// flat, slightly uneven base, the column's (domed) top, edges from the cell profile (steep,
	// so the shape noise can't break fragments off the rim)
	let hb = n.y * 0.025;
	// columns whose top stays very low hold no cloud: the saddles between overlapping weak cells
	// along a street made long, thin, flat ribbons, and the thin rims of each dome made it a flat
	// pancake. Without them the cells stay separate and their sides rise steeply.
	let Ce = sat( ( w.y - hL ) * 3.5 ) * smoothstep( 0.0, 0.45, w.x ) * smoothstep( hb, hb + 0.012, hL ) * smoothstep( 0.1, 0.2, w.y );
	// the shape noise carves the boundary. x is the raw shape value (density before the ramp,
	// negative outside): the detail erodes it in the same units, and the coarse search uses it
	// to slow down near a cloud
	return vec4f( n.x + Ce - 1.0, sat( hL / max( w.y, 0.05 ) ), n.y, n.z );
}

// three detail octaves per fetch; s: size (m) of the coarsest features
fn cloudsOctaves( uvw: vec3f, s: f32, foot: f32 ) -> f32 {
	let d = textureSampleLevel( cloudsDetailTex, smpLinearRepeat, uvw, 0.0 ).xyz;
	let w = vec3f( smoothstep( s * 0.24, s * 0.09, foot ), smoothstep( s * 0.12, s * 0.045, foot ), smoothstep( s * 0.06, s * 0.0225, foot ) );
	return dot( mix( vec3f( CL_D_MEAN ), d, w ), vec3f( 0.56, 0.32, 0.12 ) );
}

// full density with detail erosion. b: result of cloudsBase, foot: pixel footprint (m) that filters the
// octaves. Returns vec2( density, lump ) (1 on a lump, 0 in a crease: shades the crevices)
fn cloudsErode( p: vec3f, b: vec4f, foot: f32 ) -> vec2f {
	let alt = p.y + ( p.x * p.x + p.z * p.z ) / ${W(2*ve)};
	let np = p.xz + cloudsParams.nOrigin;
	// low frequency swirl of the detail lookup
	let sw = ( b.zw - 0.5 ) * ( 0.3 * ( 1.0 - b.y * 0.6 ) );
	let dp = vec3f( np.x, alt, np.y ) / ${W(Oe)} + vec3f( sw.x, 0.0, sw.y ) + vec3f( frame.time * 0.0015, 0.0, 0.0 );
	var f1 = CL_D_MEAN;
	var f2 = CL_D_MEAN;
	if ( foot < ${W(Ae*.24)} ) {
		f1 = cloudsOctaves( dp, ${W(Ae)}, foot );
		// close range: a finer fetch (lumps down to ~3 m) keeps near clouds crisp
		if ( foot < ${W(Me*.24)} ) {
			f2 = cloudsOctaves( dp * ${W(je)} + 0.37, ${W(Me)}, foot );
		}
	}
	let crease = clCreaseOf( clErosionField( f1 * 0.78 + f2 * 0.22, b ) );
	// the creases are eaten: round lumps (cauliflower) on the upper parts, wisps underneath
	return vec2f( clEroded( b, crease ), 1.0 - crease );
}

// the cloud field leans downwind with height (wind shear)
fn cloudsSheared( p: vec3f ) -> vec3f {
	let lean = max( p.y - cloudsParams.bottom, 0.0 ) * ${W(Ce)};
	return vec3f( p.x - cloudsParams.windN.x * lean, p.y, p.z - cloudsParams.windN.y * lean );
}

// Key light of the clouds: the sun while it is the app's key light (seen from cloud altitude,
// so it keeps lighting the clouds a little after it has set at sea level), else the moon.
// E: illuminance before the earth shadow.
struct CloudsLight { dir: vec3f, E: vec3f, isMoon: bool };
fn cloudsKeyLight( altKm: f32 ) -> CloudsLight {
	var l: CloudsLight;
	l.isMoon = dot( frame.sunDir, atmosphereParams.sunDir ) < 0.9999;
	let sunE = atmosphereSampleTransmittance( 6360.0 + altKm, frame.sunDir.y ) * atmosphereParams.sunIlluminance;
	l.dir = frame.sunDir;
	l.E = select( sunE, frame.sunColor, l.isMoon );
	return l;
}

// earth shadow on a point at altitude alt (m) and horizontal offset pxz (m) from the camera: the
// light is below its horizon once mu < -sqrt( 2 alt / R ) (the local vertical tilts with distance)
fn cloudsEarthShadow( light: CloudsLight, alt: f32, pxz: vec2f ) -> f32 {
	let mu = light.dir.y + dot( light.dir.xz, pxz ) / CL_EARTH_R;
	let lit = smoothstep( -0.006, 0.006, mu + sqrt( max( alt, 0.0 ) * ${W(2/ve)} ) );
	return select( lit, 1.0, light.isMoon );
}

// cubic B-spline filtered texture lookup in 4 bilinear taps (GPU Gems 2, ch. 20): magnified cirrus fibres
// stay smooth instead of showing the bilinear texel grid (res: texels at mip 0)
fn cloudsBspline( uv: vec2f, lod: f32 ) -> vec4f {
	let size = ${W(U)} / exp2( lod );
	let st = uv * size - 0.5;
	let i = floor( st );
	let fr = st - i;
	let f2 = fr * fr; let f3 = f2 * fr;
	let w0 = ( - f3 + f2 * 3.0 - fr * 3.0 + 1.0 ) / 6.0;
	let w1 = ( f3 * 3.0 - f2 * 6.0 + 4.0 ) / 6.0;
	let w3 = f3 / 6.0;
	let w2 = 1.0 - w0 - w1 - w3;
	let g0 = w0 + w1; let g1 = w2 + w3;
	let p0 = ( i - 0.5 + w1 / g0 ) / size; let p1 = ( i + 1.5 + w3 / g1 ) / size;
	return textureSampleLevel( cloudsFibTex, smpLinearRepeat, vec2f( p0.x, p0.y ), lod ) * ( g0.x * g0.y )
		+ textureSampleLevel( cloudsFibTex, smpLinearRepeat, vec2f( p1.x, p0.y ), lod ) * ( g1.x * g0.y )
		+ textureSampleLevel( cloudsFibTex, smpLinearRepeat, vec2f( p0.x, p1.y ), lod ) * ( g0.x * g1.y )
		+ textureSampleLevel( cloudsFibTex, smpLinearRepeat, vec2f( p1.x, p1.y ), lod ) * ( g1.x * g1.y );
}

fn cloudsToWind( v: vec2f ) -> vec2f { return vec2f( v.x * CL_HC + v.y * CL_HS, v.y * CL_HC - v.x * CL_HS ); }

// anisotropic filtering: n taps along the long axis of the footprint at the mip of its short axis
fn cloudsFibres( q: vec2f, fA: vec2f, fB: vec2f, tile: f32, rot: f32 ) -> vec4f {
	let cr = cos( rot ); let sr = sin( rot );
	let wq = cloudsToWind( q ); let wa = cloudsToWind( fA ); let wb = cloudsToWind( fB );
	let uv = vec2f( wq.x * cr + wq.y * sr, wq.y * cr - wq.x * sr ) / tile;
	let a = vec2f( wa.x * cr + wa.y * sr, wa.y * cr - wa.x * sr ) / tile;
	let b = vec2f( wb.x * cr + wb.y * sr, wb.y * cr - wb.x * sr ) / tile;
	let la = length( a ) * ${W(U)}; let lb = length( b ) * ${W(U)};
	let major = select( b, a, la > lb );
	const n = 3;
	let lod = max( log2( max( min( la, lb ), max( la, lb ) / f32( n ) ) ), 0.0 );
	var sum = vec4f( 0.0 );
	for ( var i = 0; i < n; i++ ) {
		sum += cloudsBspline( uv + major * ( ( f32( i ) + 0.5 ) / f32( n ) - 0.5 ), lod );
	}
	return sum / f32( n );
}

// Cirrus veil seen along rd: vec4( radiance, transmittance ). A thin sheet on a curved-earth
// shell, so its fibres converge toward the horizon in true perspective. Its coverage varies
// only over hundreds of km (clearer and thicker parts of the sky, no outlines); long, gently
// curved fibres follow the upper wind and give a low contrast texture. The fibre texture is
// filtered anisotropically with the footprint of one pixel (pxAngle, radians), which turns
// distant fibres into a smooth veil. Lighting: single scattering by ice crystals (strong
// forward peak: bright near the sun, a faint 22 degree halo) plus multiple scattering and sky
// light; lit by the sun from below its horizon for a while after sunset.
fn cloudsHigh( rd: vec3f, pxAngle: f32 ) -> vec4f {
	let H = cloudsParams.cirrusAlt;
	let light = cloudsKeyLight( 9.0 );
	let sunDir = light.dir;
	let cosT = dot( rd, sunDir );

	// geometry: hit point, local incidence, pixel footprint on the sheet (across the view and
	// along it, stretched by 1 / mu)
	let t = cloudsShell( cloudsParams.camY, rd, H );
	let pxz = rd.xz * t;
	let up = normalize( vec3f( pxz.x / CL_EARTH_R, 1.0, pxz.y / CL_EARTH_R ) );
	let mu = max( dot( rd, up ), 0.02 );
	let radial = normalize( rd.xz + vec2f( 1e-6, 0.0 ) );
	let fA = vec2f( - radial.y, radial.x ) * ( t * pxAngle );
	let fB = radial * ( t * pxAngle / mu );
	let q = pxz + cloudsParams.camXZ - cloudsParams.hOffset;

	// coverage: patches of 5 - 50 km with clear gaps, modulated over hundreds of km, broad bands
	let syn = textureSampleLevel( cloudsSynTex, smpLinearRepeat, cloudsToWind( q ) * ${W(1/Ie)}, 0.0 );
	let cov = smoothstep( 0.15, 0.85, syn.x ) * smoothstep( 0.4, 0.72, syn.z ) * ( syn.y * 0.4 + 0.6 );
	// fibres at two scales (hides the tiling of the texture)
	let f1 = cloudsFibres( q, fA, fB, ${W(Le)}, 0.0 );
	let f2 = cloudsFibres( q, fA, fB, ${W(Le*2.3)}, 0.5 );
	let fib = f1.x * 0.6 + f2.x * 0.4;
	let veil = f1.y * 0.5 + f2.y * 0.5;
	// vertical optical depth: faint wisps (opacity mostly 0.05 - 0.2 at the default amount) over
	// a thinner veil
	let amount = cloudsParams.cirrus * ( cloudsParams.coverage * 0.5 + 0.78 );
	let tau = amount * 0.4 * cov * ( fib * 0.75 + 0.25 ) * ( veil * 0.4 + 0.8 );
	// slant path, bounded so the veil doesn't turn into a white band at the horizon
	let alpha = 1.0 - exp( - tau / max( mu, 0.25 ) );

	// lighting: the key light at the sheet (sunset colours depend on the altitude)
	let muS = dot( sunDir, up );
	let E = select( atmosphereSampleTransmittance( 6360.0 + H / 1000.0, muS ) * atmosphereParams.sunIlluminance, light.E, light.isMoon )
		* cloudsEarthShadow( light, H, pxz );
	// ice: strong forward peak, a faint 22 degree halo, some backscatter; thin: mostly single
	// scattering, a little multiply scattered light
	let hd = ( acos( clamp( cosT, -1.0, 1.0 ) ) - 0.384 ) / 0.02;
	let halo = exp( - hd * hd ) * 0.04;
	let phase = clPhaseHG( cosT, 0.85 ) * 0.4 + clPhaseHG( cosT, 0.3 ) * 0.35 + clPhaseHG( cosT, -0.15 ) * 0.25 + halo;
	let Ts = exp( tau * -0.5 / max( muS, 0.1 ) );
	let L = ( E * ( phase * Ts + ( 1.0 - Ts ) * 0.06 ) + frame.skyIrradiance * 0.9 ) * alpha;
	// aerial perspective: haze in front of the sheet shows sky light where the sheet hides it
	let tr = exp( t * ${W(-.25/ze)} );
	let skyL = atmosphereSkyLuminance( rd );
	return vec4f( L * tr + skyL * alpha * ( 1.0 - tr ), 1.0 - alpha );
}

// Samples lie on a lattice along the ray, shared by all rays and jittered per frame: steps of
// ds in distance bands ( [0, 5), [5, 10), [10, 20), [20, 40), 40+ km, ds doubling), fine points
// every ds, coarse points every coarse fine points. Jumps over empty space snap onto it, so
// neighbouring pixels always sample the clouds at consistent positions (arbitrary landing
// points after a jump would average into contour lines)
const CL_B0: f32 = 2500.0;
fn cloudsBand( t: f32 ) -> f32 { return clamp( floor( log2( max( t, CL_B0 ) / CL_B0 ) ), 0.0, 4.0 ); }
fn cloudsBandStart( b: f32 ) -> f32 { return select( exp2( b ) * CL_B0, 0.0, b == 0.0 ); }
fn cloudsPosMod( x: f32, c: f32 ) -> f32 { return x - floor( x / c ) * c; }

struct CloudsMarch { L: vec3f, T: f32, depth: f32 };
${Je(`View`,{maxSteps:200,maxDist:5e4,ds0:24,dsMax:120,coarse:4,lightSteps:[12,50,140,350,900,1800],lightDetail:3,detail:!0,ambient:1.2,pxAngle:`cloudsParams.camTan.y * 2.0 / cloudsParams.displayH`})}
${Je(`Pano`,{maxSteps:56,maxDist:5e4,ds0:60,dsMax:320,coarse:2,lightSteps:[120,500],lightDetail:0,detail:!1,ambient:1.2,pxAngle:W(2*z/Ne)})}
`}),this.shadowModule=new j({name:`cloudsShadow`,deps:[t],uniforms:this.params,uniformName:`cloudsParams`,bindings:{cloudsShadowMap:{texture:this.shadowMap}},code:`
// cloud shadow transmittance (1 = clear) at a world position. Manual bilinear filtering of an
// unfilterable texture: costs no sampler in the (sampler hungry) scene materials.
fn cloudsShadowTap( i: vec2i ) -> f32 { return textureLoad( cloudsShadowMap, clamp( i, vec2i( 0 ), vec2i( 255 ) ), 0 ).x; }
fn cloudsShadow( worldXZ: vec2f ) -> f32 {
	let uv = ( worldXZ - cloudsParams.shadowCenter ) / cloudsParams.shadowSize + 0.5;
	let st = uv * ${W(Re)} - 0.5;
	let i0 = vec2i( floor( st ) );
	let fr = fract( st );
	let s = mix( mix( cloudsShadowTap( i0 ), cloudsShadowTap( i0 + vec2i( 1, 0 ) ), fr.x ), mix( cloudsShadowTap( i0 + vec2i( 0, 1 ) ), cloudsShadowTap( i0 + vec2i( 1, 1 ) ), fr.x ), fr.y );
	// no data outside the map: fade to unshadowed at its border
	let e = abs( uv - 0.5 );
	let inside = smoothstep( 0.5, 0.42, max( e.x, e.y ) );
	return mix( 1.0, s, cloudsParams.shadowStrength * inside );
}
`}),this.module=new j({name:`clouds`,deps:[t,n,this.shadowModule],uniforms:this.params,uniformName:`cloudsParams`,bindings:{cloudsPanorama:{texture:this.panorama},cloudsView:{texture:()=>this.viewTex}},code:`
${Ke(`cloudsViewCatmullRom`,`cloudsView`)}

// vec4(rgb in-scattered radiance, a transmittance) for a view direction (panorama)
fn cloudsSample( dir: vec3f ) -> vec4f {
	let az = atan2( dir.z, dir.x );
	let u = fract( az / ${W(2*z)} );
	let elev = - acos( clamp( dir.y, -1.0, 1.0 ) ) + ${W(z/2)};
	let t = clamp( ( elev + ${W(4/180*z)} ) / ${W(94/180*z)}, 0.0, 1.0 );
	let v = sqrt( t );
	let s = textureSampleLevel( cloudsPanorama, smpLinearRepeat, vec2f( u, v ), 0.0 );
	// below the panorama range: no clouds
	let below = smoothstep( -0.07, -0.03, dir.y );
	return vec4f( s.rgb * below, mix( 1.0, s.a, below ) );
}

// Full resolution clouds for the main background. The view texture is looked up with the camera
// it was traced with (it can lag behind: underwater frames skip the tracing); directions outside
// it, or a texture without data yet (startup, resize), fall back to the panorama, so the sky can
// never show empty texels
// Transmittance for the sun's disc behind the clouds. The cloud march stops once less than 0.3 % of
// the light gets through and reports that remainder, which (noisy from frame to frame) let a
// clamped sun disc of 2500x the sky shine and sparkle through thick cloud: below ~0.4 % it is dark.
fn cloudsSunTransmittance( T: f32 ) -> f32 { return T * smoothstep( 0.004, 0.04, T ); }

fn cloudsSampleView( dir: vec3f ) -> vec4f {
	let uv = cloudsProject( dir, cloudsParams.viewRight, cloudsParams.viewUp, cloudsParams.viewFwd, cloudsParams.viewTan );
	let inside = cloudsParams.viewValid > 0.5 && dot( dir, cloudsParams.viewFwd ) > 0.01 && uv.x >= 0.0 && uv.x <= 1.0 && uv.y >= 0.0 && uv.y <= 1.0;
	if ( inside ) {
		// bicubic (Catmull-Rom) upsampling of the half resolution history keeps the edges crisp
		let v = max( cloudsViewCatmullRom( uv, cloudsParams.viewSize ), vec4f( 0.0 ) );
		let above = smoothstep( -0.05, -0.03, dir.y );
		return vec4f( v.rgb * above, mix( 1.0, min( v.a, 1.0 ), above ) );
	}
	return cloudsSample( dir );
}

`})}_buildKernels(){let e=new j({name:`cloudsNoise`,deps:[t],code:We}),n=this.helpersModule,r=(e,t,n,r,i=[8,8,1])=>new A({label:e,modules:t,bindings:n,code:r,workgroupSize:i}),i=`@compute @workgroup_size( WG_X, WG_Y, WG_Z ) fn main( @builtin( global_invocation_id ) gid: vec3u )`;this._noiseKernels={shape:r(`Cloud Shape Noise`,[e],{outTex:{storageTexture:this.shapeTex}},`${i} {
	let p = ( vec3f( gid ) + 0.5 ) / ${W(xe)};
	let b = clBillows( p, 4.0 );
	let pn = clPerlinFbm( p, 4.0 ) * 0.9 + 0.5;
	// perlin-worley: remap( perlin, 0, 1, worley, 1 ) keeps the billows, breaks their regularity
	let pw = b + sat( pn ) * ( 1.0 - b ) * 0.5;
	let base = sat( ( pw - 0.42 ) / 0.5 );
	let cx = clGnoise( p + 0.31, 4.0 ) * 0.7 + 0.5;
	let cz = clGnoise( p + 0.67, 4.0 ) * 0.7 + 0.5;
	textureStore( outTex, gid, vec4f( base, sat( cx ), sat( cz ), 1.0 ) );
}`,[4,4,4]),detail:r(`Cloud Detail Noise`,[e],{outTex:{storageTexture:this.detailTex}},`
fn fbmW( p: vec3f, c: f32 ) -> f32 { return clWorley3( p, c ) * 0.625 + clWorley3( p, c * 2.0 ) * 0.25 + clWorley3( p, c * 4.0 ) * 0.125; }
${i} {
	let p = ( vec3f( gid ) + 0.5 ) / ${W(De)};
	textureStore( outTex, gid, vec4f( sat( fbmW( p, 4.0 ) ), sat( fbmW( p, 8.0 ) ), sat( fbmW( p, 16.0 ) ), 1.0 ) );
}`,[4,4,4]),weather:r(`Cloud Weather`,[e],{outTex:{storageTexture:this.weatherTex}},`
// cells of varying size: max over cells of a blob that fades out at its random radius,
// cells switch on where the mesoscale field allows. returns vec2( blob, its size )
fn blobs( p: vec2f, cells: vec2f, meso: f32, seed: f32 ) -> vec2f {
	let q = p * cells;
	let ip = floor( q );
	let fp = fract( q );
	var b = vec2f( 0.0 );
	for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let o = vec2f( f32( x ), f32( y ) );
		let cell = clMod2( ip + o, cells ) + seed;
		let hx = clHash2( cell ); let hy = clHash2( cell + 19.7 ); let hr = clHash2( cell + 41.3 ); let hp = clHash2( cell + 7.1 );
		let d = length( o + vec2f( hx, hy ) * 0.6 + 0.2 - fp );
		// radii 0.34 - 0.74 cells (was up to 0.9): neighbours in a row no longer fuse into one long ridge,
		// which from underneath read as a stretched, smeared tube
		let rad = hr * hr * 0.4 + 0.34;
		let on = smoothstep( hp - 0.15, hp + 0.15, meso + 0.12 );
		let v = sat( 1.0 - d / rad ) * on;
		if ( v > b.x ) { b = vec2f( v, hr ); }
	} }
	return b;
}
${i} {
	let p = ( vec2f( gid.xy ) + 0.5 ) / ${W(V)};
	let meso = clVnoise2( p, vec2f( 4.0 ) ) * 0.6 + clVnoise2( p, vec2f( 8.0 ) ) * 0.3 + clVnoise2( p, vec2f( 16.0 ) ) * 0.1;
	// low frequency warp: irregular footprints, wavy streets
	let pw = p + ( vec2f( clVnoise2( p, vec2f( 24.0 ) ), clVnoise2( p + 0.37, vec2f( 24.0 ) ) ) - 0.5 ) * 0.03;
	// cloud streets along the wind (x), about 3 km apart
	let street = sin( pw.y * ${W(2*z*11)} + clVnoise2( p, vec2f( 3.0 ) ) * 6.0 ) * 0.5 + 0.5;
	// fair weather cumulus: cells of 0.5 - 2 km, mostly along the streets
	// (loosely: a street seen end-on from under it lines its cells up into one long tube)
	let small = blobs( pw, vec2f( 15.0, 19.0 ), meso * 0.7 + street * 0.22 - 0.16, 0.0 );
	// big cells and towers (used far from the island only)
	let big = blobs( pw, vec2f( 6.0, 8.0 ), meso - 0.1, 3.7 );
	// turrets: several bumps per cell
	let lump = clVnoise2( pw, vec2f( 80.0 ) ) * 0.65 + clVnoise2( pw + 0.5, vec2f( 160.0 ) ) * 0.35;
	// top of the small cells (fraction of the layer): bigger cells grow taller
	let top = ( small.y * 0.35 + 0.4 ) * ( clVnoise2( p, vec2f( 12.0 ) ) * 0.5 + 0.75 );
	textureStore( outTex, gid.xy, vec4f( small.x, sat( top ), lump, big.x ) );
}`),syn:r(`Cloud Synoptic Fields`,[e],{outTex:{storageTexture:this.synTex}},`${i} {
	let p = ( vec2f( gid.xy ) + 0.5 ) / ${W(Fe)};
	let cov = clGfbm( p, vec2f( 2.0, 3.0 ), 0.31 );
	let streets = clGfbm( p, vec2f( 4.0, 14.0 ), 0.59 );
	let patches = clGfbm( p, vec2f( 10.0, 14.0 ), 0.83 ) * 0.7 + clGfbm( p, vec2f( 28.0, 40.0 ), 0.21 ) * 0.3;
	textureStore( outTex, gid.xy, clamp( vec4f( cov, streets, patches, 1.0 ), vec4f( 0.0 ), vec4f( 1.0 ) ) );
}`),aux:r(`Cloud Fibre Flow`,[e],{outTex:{storageTexture:this.auxTex}},`
fn psi( q: vec2f ) -> f32 { return clGnoise2( q, vec2f( 3.0 ) ) * 0.5 + clGnoise2( q + 0.37, vec2f( 7.0 ) ) * 0.25 + clGnoise2( q + 0.71, vec2f( 15.0 ) ) * 0.1; }
// sparse jittered points: n cells per texture, probability, radius (cells), seed
fn points( p: vec2f, cluster: f32, n: f32, prob: f32, sigma: f32, seed: f32 ) -> f32 {
	let q = p * n;
	let ip = floor( q );
	let fp = fract( q );
	var v = 0.0;
	for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let o = vec2f( f32( x ), f32( y ) );
		let c = clMod2( ip + o, vec2f( n ) ) + seed;
		let pos = o + vec2f( clHash2( c ), clHash2( c + 19.7 ) ) * 0.8 + 0.1;
		let on = select( 0.0, 1.0, clHash2( c + 41.3 ) < cluster * prob );
		let d = pos - fp;
		v = max( v, exp( dot( d, d ) * ( -0.5 / ( sigma * sigma ) ) ) * on * ( clHash2( c + 7.1 ) * 0.7 + 0.3 ) );
	} }
	return v;
}
${i} {
	let p = ( vec2f( gid.xy ) + 0.5 ) / ${W(U)};
	let e = ${W(1/U)};
	let curl = vec2f( psi( p + vec2f( 0.0, e ) ) - psi( p - vec2f( 0.0, e ) ), psi( p - vec2f( e, 0.0 ) ) - psi( p + vec2f( e, 0.0 ) ) ) / ( 2.0 * e );
	let dir = normalize( vec2f( 1.0, 0.0 ) + vec2f( 0.0, clGnoise2( p + 0.13, vec2f( 3.0 ) ) * 0.5 ) + curl * 0.05 );
	let cluster = sat( clGfbm( p, vec2f( 5.0 ), 0.9 ) * 1.6 - 0.3 );
	let seeds = max( points( p, cluster, 110.0, 0.3, 0.18, 0.0 ), points( p, cluster, 44.0, 0.3, 0.18, 3.3 ) * 0.8 );
	// tufts (heads of hooked filaments) and, just downwind of them, a sideways sag of the flow
	let tuft = points( p, cluster, 40.0, 0.4, 0.1, 6.1 );
	let droop = points( p, cluster, 40.0, 0.4, 0.3, 6.1 );
	textureStore( outTex, gid.xy, vec4f( seeds, atan2( dir.y, dir.x ), tuft, droop ) );
}`),fib:r(`Cloud Fibres`,[e],{auxTex:{texture:this.auxTex},outTex:{storageTexture:this.fibTex}},`${i} {
	const LIC_STEPS = 44;
	let LIC_STEP = ${W(1/U)};
	let p = ( vec2f( gid.xy ) + 0.5 ) / ${W(U)};
	var x1 = p; var x2 = p;
	var fib = 0.0;
	var head = 0.0;
	for ( var i = 0; i < LIC_STEPS; i++ ) {
		let k = f32( i );
		let a = textureSampleLevel( auxTex, smpLinearRepeat, x1, 0.0 );
		fib += a.x * sin( ( k + 0.5 ) * ${W(z/44)} );
		x1 -= vec2f( cos( a.y ), sin( a.y ) ) * LIC_STEP;
		// hooked tails: from the tuft downwind, sagging sideways
		let b = textureSampleLevel( auxTex, smpLinearRepeat, x2, 0.0 );
		head += b.z * exp( k * ${W(-1/12)} );
		x2 -= normalize( vec2f( cos( b.y ), sin( b.y ) + b.w * 1.2 ) ) * LIC_STEP;
	}
	let breakup = sat( clGfbm( p, vec2f( 24.0 ), 0.71 ) * 1.6 - 0.25 );
	let wisps = ( 1.0 - exp( fib * -0.8 ) ) * breakup;
	let hooks = 1.0 - exp( head * -0.5 );
	let veil = clGfbm( p, vec2f( 4.0 ), 0.33 );
	textureStore( outTex, gid.xy, vec4f( sat( max( wisps, hooks ) ), sat( veil ), 0.0, 1.0 ) );
}`)};let a=this.params,o=new j({name:`cloudsSdfParams`,deps:[t,n],uniforms:a,uniformName:`cloudsParams`,code:``});this.sdfOccKernel=r(`Cloud SDF Occupancy`,[o],{weatherTex:{texture:this.weatherTex},outTex:{storageTexture:this.sdfA}},`${i} {
	let ix = i32( gid.x ); let iy = i32( gid.y );
	let h0 = f32( gid.z ) / ${W(ye)};
	let thr = 1.0 - cloudsParams.sdfCoverage * 1.3;
	// conservative: maxima of every weather quantity around the cell (they are interpolated
	// separately), big cells assumed allowed
	var mx = vec4f( 0.0 );
	for ( var y = -1; y <= 2; y++ ) { for ( var x = -1; x <= 2; x++ ) {
		let wc = vec2i( ( ix * 2 + x + ${V} ) % ${V}, ( iy * 2 + y + ${V} ) % ${V} );
		mx = max( mx, textureLoad( weatherTex, wc, 0 ) );
	} }
	let cs = sat( ( mx.x - thr ) / max( 1.0 - thr, 0.05 ) );
	let cb = sat( ( mx.w - thr ) / max( 1.0 - thr, 0.05 ) );
	let occ = max( select( -1.0, clSmallTop( cs, mx.y, mx.z ), cs > 0.0 ), select( -1.0, clBigTop( cb, mx.z ), cb > 0.0 ) ) - h0;
	textureStore( outTex, gid, vec4f( select( 1.0, 0.0, occ > 0.0 ), 0.0, 0.0, 1.0 ) );
}`),this.sdfXKernel=r(`Cloud SDF X`,[t],{src:{texture:this.sdfA},outTex:{storageTexture:this.sdfB}},`${i} {
	let ix = i32( gid.x ); let iy = i32( gid.y ); let iz = i32( gid.z );
	var d = ${W(25)};
	for ( var k = -24; k <= ${be}; k++ ) {
		if ( textureLoad( src, vec3i( ( ix + k + ${H} ) % ${H}, iy, iz ), 0 ).x * 255.0 < 0.5 ) {
			d = min( d, f32( abs( k ) ) );
		}
	}
	textureStore( outTex, gid, vec4f( d / 255.0, 0.0, 0.0, 1.0 ) );
}`),this.sdfYKernel=r(`Cloud SDF Y`,[t],{src:{texture:this.sdfB},outTex:{storageTexture:this.sdfA}},`${i} {
	let ix = i32( gid.x ); let iy = i32( gid.y ); let iz = i32( gid.z );
	var d = ${W(25)};
	for ( var k = -24; k <= ${be}; k++ ) {
		d = min( d, max( textureLoad( src, vec3i( ix, ( iy + k + ${H} ) % ${H}, iz ), 0 ).x * 255.0, f32( abs( k ) ) ) );
	}
	textureStore( outTex, gid, vec4f( d / 255.0, 0.0, 0.0, 1.0 ) );
}`),this.sdfZKernel=r(`Cloud SDF Z`,[t],{src:{texture:this.sdfA},outTex:{storageTexture:this.sdfTex}},`${i} {
	let ix = i32( gid.x ); let iy = i32( gid.y ); let iz = i32( gid.z );
	var d = ${W(25)};
	for ( var k = -15; k <= 15; k++ ) {
		let z = iz + k;
		if ( z >= 0 && z < ${ye} ) {
			d = min( d, max( textureLoad( src, vec3i( ix, iy, z ), 0 ).x * 255.0, f32( abs( k ) ) ) );
		}
	}
	textureStore( outTex, gid, vec4f( d / 255.0, 0.0, 0.0, 1.0 ) );
}`),this._traceSets=[];for(let e=0;e<He;e++)this._traceSet(e);let s=e=>`
// per pixel random offset (white noise: subsampled every 4 pixels, structured noise such as
// interleaved gradient noise would alias into a visible grid) for the golden ratio sequence
fn pixelHash( px: vec2f ) -> f32 {
	var p3 = fract( vec3f( px.x, px.y, px.x ) * vec3f( 0.1031, 0.1030, 0.0973 ) );
	p3 += dot( p3, p3.yzx + 33.33 );
	return fract( ( p3.x + p3.y ) * p3.z );
}
${i} {
	${e?`let px = gid.xy;`:`let px = gid.xy * vec2u( 8u, 4u ) + vec2u( cloudsParams.panoSlot );`}
	if ( px.x >= ${Ne}u || px.y >= ${Pe}u ) { return; }
	let uv = ( vec2f( px ) + 0.5 ) / vec2f( ${W(Ne)}, ${W(Pe)} );
	let az = uv.x * ${W(2*z)};
	let elev = uv.y * uv.y * ${W(94/180*z)} - ${W(4/180*z)};
	let rd = vec3f( cos( elev ) * cos( az ), sin( elev ), cos( elev ) * sin( az ) );
	let jitter = pixelHash( vec2f( px ) );
	let m = cloudsMarchPano( rd, jitter );
	// panorama texel: 2 pi / PANO_W across; the elevation mapping is similar near the horizon
	let hi = cloudsHigh( rd, ${W(2*z/Ne)} );
	textureStore( outTex, px, clOver( vec4f( m.L, m.T ), hi ) );
}`;this.panoKernel=r(`Clouds Panorama`,[this.coreModule],{outTex:{storageTexture:this.panorama}},s(!1)),this.panoFullKernel=r(`Clouds Panorama (full)`,[this.coreModule],{outTex:{storageTexture:this.panorama}},s(!0)),this.shadowKernel=r(`Cloud Shadow`,[this.coreModule],{outTex:{storageTexture:this.shadowMap}},`${i} {
	let px = vec2u( gid.x, gid.y * 4u + u32( cloudsParams.shadowPhase ) );
	let uv = ( vec2f( px ) + 0.5 ) / ${W(Re)};
	// camera relative ground position
	let gxz = cloudsParams.shadowCenter + ( uv - 0.5 ) * cloudsParams.shadowSize - cloudsParams.camXZ;
	let sunDir = frame.sunDir;
	let mu = max( sunDir.y, 0.08 );
	let tb = cloudsParams.bottom / mu;
	let tt = cloudsParams.top / mu;
	var od = 0.0;
	const steps = 8;
	for ( var k = 0; k < steps; k++ ) {
		let t = mix( tb, tt, ( f32( k ) + 0.5 ) / f32( steps ) );
		let p = cloudsSheared( vec3f( gxz.x, 0.0, gxz.y ) + sunDir * t );
		od += clMeanDensity( cloudsBase( p, cloudsWeather( p.xz ) ) );
	}
	let T = exp( od * cloudsParams.densityScale * ( ( tt - tb ) / f32( steps ) ) * -0.5 );
	textureStore( outTex, px, vec4f( T, 0.0, 0.0, 1.0 ) );
}`)}_traceSet(e){if(this._traceSets[e])return this._traceSets[e];let t=new n(`CloudsTrace`,{slot:[`vec2f`,new h],subPixel:[`vec2f`,new h],prevRight:[`vec3f`,new x],frameNoise:[`f32`,0],prevUp:[`vec3f`,new x],rebuildK:[`f32`,-1],prevFwd:[`vec3f`,new x],minAlpha:[`f32`,.12],prevTan:[`vec2f`,new h(1,1)],historyValid:[`f32`,0],pad:[`f32`,0],camDelta:[`vec3f`,new x],camDeltaHi:[`vec3f`,new x]},{label:`cloudsTrace`+e}),r=new j({name:`cloudsTrace`+e,deps:[this.coreModule],uniforms:t,uniformName:`cloudsTrace`,code:`
fn cloudsViewDir( uv: vec2f ) -> vec3f {
	let ndc = vec2f( uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0 ) * cloudsParams.camTan;
	return normalize( cloudsParams.camFwd + cloudsParams.camRight * ndc.x + cloudsParams.camUp * ndc.y );
}
// interleaved gradient noise (Jimenez 2014)
fn cloudsIGN( px: vec2f ) -> f32 { return fract( fract( dot( px, vec2f( 0.06711056, 0.00583715 ) ) ) * 52.9829189 ); }
fn cloudsTracedPixel( tp: vec2u ) -> vec2f { return vec2f( tp * 4u + vec2u( cloudsTrace.slot ) ) + 0.5 + cloudsTrace.subPixel; }
fn cloudsOutside( tp: vec2u ) -> bool { return tp.x >= u32( cloudsParams.traceSize.x ) || tp.y >= u32( cloudsParams.traceSize.y ); }
`}),i=(e,t,n)=>new A({label:e,modules:[r],bindings:t,code:n,workgroupSize:[8,8,1]}),a=`@compute @workgroup_size( WG_X, WG_Y, WG_Z ) fn main( @builtin( global_invocation_id ) gid: vec3u )`,o=i(`Clouds Trace`,{traceOut:{storageTexture:this.traceTex},depthOut:{storageTexture:this.traceDepth}},`${a} {
	let tp = gid.xy;
	if ( cloudsOutside( tp ) ) { return; }
	let px = cloudsTracedPixel( tp );
	let rd = cloudsViewDir( px / cloudsParams.viewSize );
	// well distributed in space (interleaved gradient noise on the grid of traced pixels) and over
	// the traces of each pixel (per cycle offset): the residual noise is high frequency, easy to average
	let jitter = fract( cloudsIGN( vec2f( tp ) ) + cloudsTrace.frameNoise );
	let m = cloudsMarchView( rd, jitter );
	textureStore( traceOut, tp, vec4f( m.L, m.T ) );
	// depth + opacity of the cumulus: the resolve reprojects either the cumulus or the high layers
	textureStore( depthOut, tp, vec4f( m.depth, 1.0 - m.T, 0.0, 1.0 ) );
}`),s=i(`Clouds High Trace`,{traceDepth:{texture:this.traceDepth},highOut:{storageTexture:this.highTrace},motionOut:{storageTexture:this.motionTex}},`${a} {
	let tp = gid.xy;
	if ( cloudsOutside( tp ) ) { return; }
	let px = cloudsTracedPixel( tp );
	let rd = cloudsViewDir( px / cloudsParams.viewSize );
	var hi = vec4f( 0.0, 0.0, 0.0, 1.0 );
	if ( rd.y > -0.01 ) {
		hi = cloudsHigh( rd, cloudsParams.camTan.y * 2.0 / cloudsParams.viewSize.y );
	}
	textureStore( highOut, tp, hi );

	// motion for the resolve: the closest cumulus sample around this block (like the closest
	// depth dilation of TAA), so the edges of a cloud move with it and foreground wins
	var best = vec3f( 1e9, 0.0, 0.0 ); // depth key, depth, opacity
	let tmax = vec2i( cloudsParams.traceSize ) - 1;
	for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let dz = textureLoad( traceDepth, clamp( vec2i( tp ) + vec2i( x, y ), vec2i( 0 ), tmax ), 0 );
		let key = select( 1e9, dz.x, dz.y > 0.15 );
		if ( key < best.x ) { best = vec3f( key, dz.xy ); }
	} }
	if ( best.x > 1e8 ) {
		best = vec3f( 0.0, textureLoad( traceDepth, vec2i( tp ), 0 ).xy );
	}
	textureStore( motionOut, tp, vec4f( best.yz, 0.0, 1.0 ) );
}`),c=i(`Clouds Box`,{traceTex:{texture:this.traceTex},highTrace:{texture:this.highTrace},minOut:{storageTexture:this.boxMin},maxOut:{storageTexture:this.boxMax}},`${a} {
	let tp = vec2i( gid.xy );
	if ( cloudsOutside( gid.xy ) ) { return; }
	let tmax = vec2i( cloudsParams.traceSize ) - 1;
	var lo = vec4f( 1e4 ); var hi = vec4f( -1e4 );
	for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let q = clamp( tp + vec2i( x, y ), vec2i( 0 ), tmax );
		let c = clOver( textureLoad( traceTex, q, 0 ), textureLoad( highTrace, q, 0 ) );
		lo = min( lo, c );
		hi = max( hi, c );
	} }
	textureStore( minOut, tp, lo );
	textureStore( maxOut, tp, hi );
}`),l=(e,t)=>i(`Clouds Resolve`,{motionTex:{texture:this.motionTex},traceTex:{texture:this.traceTex},highTrace:{texture:this.highTrace},boxMin:{texture:this.boxMin},boxMax:{texture:this.boxMax},srcHistory:{texture:e},dstHistory:{storageTexture:t}},`
${Ke(`historyCatmullRom`,`srcHistory`)}
// this frame's samples upsampled (they sit at the slot of each block)
fn upsampled( p: vec2u ) -> vec4f {
	let suv = ( ( vec2f( p ) - cloudsTrace.slot ) / 4.0 + 0.5 ) / cloudsParams.traceSize;
	return clOver( textureSampleLevel( traceTex, smpLinearClamp, suv, 0.0 ), textureSampleLevel( highTrace, smpLinearClamp, suv, 0.0 ) );
}
fn b2( a: f32, b: f32 ) -> f32 { return abs( a - b ) * 2.0 + b; }
${a} {
	let p = gid.xy;
	if ( p.x >= u32( cloudsParams.viewSize.x ) || p.y >= u32( cloudsParams.viewSize.y ) ) { return; }
	let uv = ( vec2f( p ) + 0.5 ) / cloudsParams.viewSize;
	let rd = cloudsViewDir( uv );
	if ( rd.y < -0.06 ) { return; }

	let tp = p / 4u;
	let fresh = ( p.x % 4u ) == u32( cloudsTrace.slot.x ) && ( p.y % 4u ) == u32( cloudsTrace.slot.y );
	let dz = textureLoad( motionTex, vec2i( tp ), 0 );
	// where was this cloud point last frame (camera motion and wind drift): cumulus, or the high
	// layers where there is no cumulus in front
	let T = cloudsTrace;
	let pdC = normalize( rd * dz.x + T.camDelta );
	let pdH = normalize( rd * cloudsShell( cloudsParams.camY, rd, cloudsParams.cirrusAlt ) + T.camDeltaHi );
	let pd = select( pdH, pdC, dz.y > 0.3 );
	let puv = mix( cloudsProject( pdH, T.prevRight, T.prevUp, T.prevFwd, T.prevTan ), cloudsProject( pdC, T.prevRight, T.prevUp, T.prevFwd, T.prevTan ), smoothstep( 0.1, 0.5, dz.y ) );
	let valid = T.historyValid > 0.5 && dot( pd, T.prevFwd ) > 0.01 && puv.x > 0.0 && puv.x < 1.0 && puv.y > 0.0 && puv.y < 1.0 && pd.y > -0.05;
	var out = vec4f( 0.0, 0.0, 0.0, 1.0 );
	if ( rd.y > -0.035 ) {
		if ( valid ) {
			// reprojected history, clamped to the range of this frame's samples around it (with a
			// margin): real changes (lighting, motion the reprojection missed) can't leave ghosts,
			// so the samples can be averaged over many frames, which removes the noise
			let h = max( historyCatmullRom( puv, cloudsParams.viewSize ), vec4f( 0.0 ) );
			let lo = textureLoad( boxMin, vec2i( tp ), 0 ); let hi = textureLoad( boxMax, vec2i( tp ), 0 );
			let pad = ( hi - lo ) * 0.25 + 0.01;
			out = select( h, clamp( h, lo - pad, hi + pad ), T.rebuildK < 0.0 );
		} else {
			out = upsampled( p );
		}

		if ( fresh ) {
			let cu = textureLoad( traceTex, vec2i( tp ), 0 );
			let hl = textureLoad( highTrace, vec2i( tp ), 0 );
			let cur = clOver( cu, hl );
			// average the jittered samples over time (removes the ray march noise); a little
			// shorter where the clouds move fast on screen (the history is resampled every frame)
			let hist = out;
			let motion = length( ( puv - uv ) * cloudsParams.viewSize );
			let a0 = T.minAlpha;
			let a = clamp( motion * 0.1 + a0, a0, 0.35 );
			// rebuilding after a camera cut: each pixel takes its own first sample as is
			out = select( cur, mix( hist, cur, a ), valid && T.rebuildK < 0.0 );
		} else if ( T.rebuildK >= 0.0 && valid ) {
			// rebuilding: pixels without a sample of their own since the cut average the upsampled
			// samples of every slot traced so far (their refresh rank is the 4x4 Bayer index)
			let x = f32( p.x % 4u ); let y = f32( p.y % 4u );
			let rank = b2( x % 2.0, y % 2.0 ) * 4.0 + b2( floor( x / 2.0 ), floor( y / 2.0 ) );
			if ( rank > T.rebuildK ) {
				out = mix( out, upsampled( p ), 1.0 / ( T.rebuildK + 1.0 ) );
			}
		}
	}

	textureStore( dstHistory, p, vec4f( out.rgb, clamp( out.a, 0.0, 1.0 ) ) );
}`),u={block:t,trace:o,high:s,box:c,resolve:[l(this.history[1],this.history[0]),l(this.history[0],this.history[1])]};return this._traceSets[e]=u,u}_resize(e,t){this._w=e,this._h=t,this._scale=this.resolutionScale;let n=Math.max(4,Math.round(e*this._scale*Ue)),r=Math.max(4,Math.round(t*this._scale*Ue));this.displayH.value=Math.max(4,t*this._scale);let i=Math.ceil(n/4),a=Math.ceil(r/4);this.viewSize.value.set(n,r),this.traceSize.value.set(i,a);for(let e of[this.traceTex,this.traceDepth,this.highTrace,this.boxMin,this.boxMax,this.motionTex])e.resize(i,a);this.history[0].resize(n,r),this.history[1].resize(n,r),this.viewValid.value=0,this.resetHistory()}_drawingBufferSize(){if(this.outputSize)return this.outputSize;let e=this.renderer;return e&&e.getDrawingBufferSize?e.getDrawingBufferSize(this._size||=new h):e&&e.width&&e.height?{x:e.width,y:e.height}:y.canvas?{x:y.canvas.width,y:y.canvas.height}:v.fields.outputResolution.value}update(e,t){this._traceIndex=0;let n=this.wind.value,r=Math.cos(this._rot),i=Math.sin(this._rot),a=this.offset.value;a.addScaledVector(n,e),a.set((a.x%B+B)%B,(a.y%B+B)%B);let o=this._offsetW;o.x+=(n.x*r+n.y*i)*e,o.y+=(n.y*r-n.x*i)*e,o.set((o.x%B+B)%B,(o.y%B+B)%B);let s=this._offsetH;s.addScaledVector(n,e*1.6),s.set((s.x%B+B)%B,(s.y%B+B)%B),t.updateMatrixWorld();let c=t.position;this.camY.value=g.clamp(c.y,1,this.bottom.value-50),n.lengthSq()>1e-6&&this.windN.value.copy(n).normalize(),this.horizonY.value=-Math.sqrt(2*this.camY.value/ve),this.nOrigin.value.set(c.x-a.x,c.z-a.y),this.wOrigin.value.set(c.x*r+c.z*i-o.x,c.z*r-c.x*i-o.y);let l=this.coverage.value;(l>this.sdfCoverage.value||l<this.sdfCoverage.value-.1)&&(this.sdfCoverage.value=Math.min(l+.04,1),this._buildSDF());let u=this._drawingBufferSize();(u.x!==this._w||u.y!==this._h||this.resolutionScale!==this._scale)&&this._resize(u.x,u.y);let d=t.matrixWorld.elements,f=Math.tan(g.degToRad(t.fov*.5))/(t.zoom||1),p=this.cam,m=this.prev;m.right.value.copy(p.right.value),m.up.value.copy(p.up.value),m.fwd.value.copy(p.fwd.value),m.tan.value.copy(p.tan.value),p.right.value.set(d[0],d[1],d[2]).normalize(),p.up.value.set(d[4],d[5],d[6]).normalize(),p.fwd.value.set(-d[8],-d[9],-d[10]).normalize(),p.tan.value.set(f*t.aspect,f);let h=this._hasPrev?c.distanceTo(this._prevCam):1/0,v=p.fwd.value.angleTo(m.fwd.value);this._turned=v;let y=_.sunDir.value;(h>8||v>.5||y.angleTo(this._prevSun)>.05||Math.abs(p.tan.value.y-m.tan.value.y)>.001*p.tan.value.y)&&this.resetHistory(),this._prevSun.copy(y),this.camDelta.value.set(c.x-this._prevCam.x-n.x*e,c.y-this._prevCam.y,c.z-this._prevCam.z-n.y*e),this.camDeltaHi.value.set(c.x-this._prevCam.x-n.x*e*1.6,c.y-this._prevCam.y,c.z-this._prevCam.z-n.y*e*1.6),this._prevCam.copy(c),this._hasPrev=!0,this.shadowPhase.value=this.frame%4,this.frame%4==0&&this.shadowCenter.value.set(c.x,c.z),this.camXZ.value.set(c.x,c.z),this.hOffset.value.copy(s),this.panoWarm>0&&(this.panoFullKernel.dispatch([Ne/8,Pe/8,1]),this.panoWarm=0),this._panoSlot(this.frame);let b=()=>{this.shadowKernel.dispatch([Re/8,Re/32,1]),this.panoKernel.dispatch([Ne/64,Pe/32,1])};if(_.cameraUnderwater.value>.5)b(),this.resetHistory();else if(this._rebuild<16){for(let e=0;e<He&&this._rebuild<16;e++)e>0&&this._holdCamera(),this.rebuildK.value=this._rebuild,this._trace(Ve[this._rebuild++]);b()}else{let e=1+Math.floor(this._since++/16);this.minAlpha.value=Math.max(.12,1/(e+1)),this.rebuildK.value=-1,this._trace(Ve[this.frame%16]),b(),this._turned>.003&&(this._holdCamera(),this._trace(Ve[(this.frame+8)%16]))}this.frame++}_trace(e){this.slot.value.set(e%4,Math.floor(e/4));let t=Math.floor(this._traces/16)+1;this.subPixel.value.set((.5+t*.7548776662)%1-.5,(.5+t*.569840291)%1-.5).multiplyScalar(.25),this.frameNoise.value=t*.6180339887%1,this._traces++;let n=this._traceSet(this._traceIndex++),r=n.block.fields,i=this.prev;r.slot.value.copy(this.slot.value),r.subPixel.value.copy(this.subPixel.value),r.frameNoise.value=this.frameNoise.value,r.rebuildK.value=this.rebuildK.value,r.minAlpha.value=this.minAlpha.value,r.historyValid.value=this.historyValid.value,r.prevRight.value.copy(i.right.value),r.prevUp.value.copy(i.up.value),r.prevFwd.value.copy(i.fwd.value),r.prevTan.value.copy(i.tan.value),r.camDelta.value.copy(this.camDelta.value),r.camDeltaHi.value.copy(this.camDeltaHi.value);let a=[Math.ceil(this.traceSize.value.x/8),Math.ceil(this.traceSize.value.y/8),1];n.trace.dispatch(a),n.high.dispatch(a),n.box.dispatch(a),n.resolve[this._pp].dispatch([Math.ceil(this.viewSize.value.x/8),Math.ceil(this.viewSize.value.y/8),1]),this.viewTex=this.history[this._pp],this._pp=1-this._pp,this.historyValid.value=1;let o=this.cam,s=this.viewCam;s.right.value.copy(o.right.value),s.up.value.copy(o.up.value),s.fwd.value.copy(o.fwd.value),s.tan.value.copy(o.tan.value),this.viewValid.value=1}_holdCamera(){let e=this.cam,t=this.prev;t.right.value.copy(e.right.value),t.up.value.copy(e.up.value),t.fwd.value.copy(e.fwd.value),t.tan.value.copy(e.tan.value),this.camDelta.value.set(0,0,0),this.camDeltaHi.value.set(0,0,0)}resetHistory(){this._rebuild=0,this._since=0,this.historyValid.value=0}_panoSlot(e){let t=Ve[e%16];this.panoSlot.value.set(t%4*2+Math.floor(e/16)%2,Math.floor(t/4))}_buildSDF(){let e=[H/8,H/8,ye];for(let t of[this.sdfOccKernel,this.sdfXKernel,this.sdfYKernel,this.sdfZKernel])t.dispatch(e)}invalidate(){this.panoWarm=1,this.resetHistory()}};function Je(e,t){let n=`min( exp2( b ) * ${W(t.ds0)}, ${W(t.dsMax)} )`,r=``,i=0;for(let e=0;e<t.lightSteps.length;e++){let n=t.lightSteps[e],a=n-i;i=n,r+=`\t\t\t\t{\n\t\t\t\t\tlet lp = cloudsSheared( pr + sunDir * ( lj * ${W(n-a*.5)} ) );\n`,e<t.lightDetail?r+=`\t\t\t\t\tlet lb = cloudsBase( lp, w );
					if ( T > 0.5 ) {
						// filtered at the size of the light segment
						od += cloudsErode( lp, lb, max( foot, ${W(a*.35)} ) ).x * ${W(a)};
					} else {
						od += clMeanDensity( lb ) * ${W(a)};
					}\n`:r+=`\t\t\t\t\tlet lb = cloudsBase( lp, cloudsWeather( lp.xz ) );\n\t\t\t\t\tod += clMeanDensity( lb ) * ${W(a)};\n`,r+=`				}
`}return`
fn cloudsBandStep${e}( b: f32 ) -> f32 { return ${n}; }
fn cloudsSnapCoarse${e}( t: f32, up: bool, jitter: f32, k0: f32 ) -> f32 {
	let b = cloudsBand( t ); let s0 = cloudsBandStart( b ); let ds = cloudsBandStep${e}( b );
	let i = ( t - s0 ) / ds - jitter;
	let m = select( floor( i + 1e-3 ), ceil( i - 1e-3 ), up );
	let mc = select( m - cloudsPosMod( m - k0, ${W(t.coarse)} ), m + cloudsPosMod( k0 - m, ${W(t.coarse)} ), up );
	return s0 + ( mc + jitter ) * ds;
}
fn cloudsMarch${e}( rd: vec3f, jitter: f32 ) -> CloudsMarch {
	let camY = cloudsParams.camY;
	let light = cloudsKeyLight( ( cloudsParams.bottom + cloudsParams.top ) * 0.0005 );
	let sunDir = light.dir;
	let pxAngle = ${t.pxAngle};
	let t0 = max( cloudsShell( camY, rd, cloudsParams.bottom ), 0.0 );
	let t1 = min( cloudsShell( camY, rd, cloudsParams.top ), ${W(t.maxDist)} );
	var L = vec3f( 0.0 );
	var T = 1.0;
	var opac = 0.0;
	var tAcc = 0.0;
	var wAcc = 0.0;
	let k0 = floor( fract( jitter * 7.31 + 0.37 ) * ${W(t.coarse)} ); // coarse phase

	let cosT = dot( rd, sunDir );
	// multiple scattering octaves (Hillaire 2016): scattering a^i, extinction b^i, eccentricity c^i
	// (sky-pro-webgpu) normalized droplet phase: 80% forward / 20% back; each order halves the asymmetry
	let phase = vec3f( clPhaseHG( cosT, 0.8 ), clPhaseHG( cosT, 0.4 ), clPhaseHG( cosT, 0.2 ) ) * 0.8
		+ vec3f( clPhaseHG( cosT, -0.2 ), clPhaseHG( cosT, -0.1 ), clPhaseHG( cosT, -0.05 ) ) * 0.2;
	let ph3 = ${W(.15/(4*z))}; // light diffused through the whole cloud (keeps thick bodies from going black)
	let sunE = light.E;
	let amb = frame.skyIrradiance * ${W(t.ambient)};
	// in-scatter probability (Schneider 2015 'powder', Nubis 2017): light scattered toward the viewer
	// builds up inside the cloud, so thin edges and the underside look darker; faded out looking
	// toward the sun, where the forward peak makes the thin edges glow (silver lining)
	let powderK = sat( cosT * -0.5 + 0.6 );
	// warm light bounced by the sunlit sea onto the undersides (at low sun the sunlight is warm)
	let bounce = frame.sunColor * ( max( sunDir.y, 0.0 ) * 0.01 + 0.003 );

	var t = cloudsSnapCoarse${e}( t0, true, jitter, k0 );
	var bd = cloudsBand( t );
	// Nubis stepping: coarse steps with the cheap density until something is hit, then step
	// back and walk through it with fine, fully detailed samples
	var fineSteps = 0;

	if ( rd.y > cloudsParams.horizonY && t1 > t0 ) {
		for ( var it = 0; it < ${t.maxSteps}; it++ ) {
			if ( t > t1 || T < 0.015 ) { break; }

			// entering the next distance band: onto its lattice
			if ( cloudsBand( t ) != bd ) {
				bd = cloudsBand( t );
				if ( fineSteps == 0 ) {
					t = cloudsSnapCoarse${e}( t, true, jitter, k0 );
				} else {
					let s0 = cloudsBandStart( bd ); let d0 = cloudsBandStep${e}( bd );
					t = s0 + ( ceil( ( t - s0 ) / d0 - jitter - 1e-3 ) + jitter ) * d0;
				}
			}

			let pr = vec3f( rd.x * t, camY + rd.y * t, rd.z * t );
			let p = cloudsSheared( pr );
			let ds = cloudsBandStep${e}( bd );

			if ( fineSteps == 0 ) {
				let sk = cloudsSkip( p );
				// the shear can move the sample up to 12% more than the ray
				let jump = sk * 0.89;
				if ( jump > ds * ${W(t.coarse)} ) {
					// far from any cloud: jump, landing on the coarse lattice (at least one stride on)
					t = max( cloudsSnapCoarse${e}( t + jump, false, jitter, k0 ), t + ds * ${W(t.coarse)} );
					bd = cloudsBand( t );
				} else {
					let b = cloudsBase( p, cloudsWeather( p.xz ) );
					// switch to fine steps a little before the surface so thin wisps aren't skipped
					if ( b.x > -0.08 ) {
						t -= ds * ${W(t.coarse-1)};
						fineSteps = 5;
					} else {
						t += ds * ${W(t.coarse)};
					}
				}
			} else {
				let w = cloudsWeather( p.xz );
				let b = cloudsBase( p, w );
				fineSteps -= 1;

				if ( b.x > 0.002 ) {
					fineSteps = 3;
					// detail level from the pixel footprint (m): the close range octave (lumps of ~13 - 51 m)
					// fades out beyond ~3 km, the erosion (~47 - 190 m) beyond ~24 km, so nothing smaller
					// than about two pixels is ever sampled (that would only alias into grain)
					let foot = t * pxAngle;
					var er = vec2f( clMeanDensity( b ), 1.0 - clMeanCrease( b ) );
					// detail erosion (every octave under 2 px: the mean erosion above)
${t.detail?`\t\t\t\t\tif ( foot < ${W(Ae*.24)} ) { er = cloudsErode( p, b, foot ); }`:``}
					let dens = er.x;

					if ( dens > 0.002 ) {
						// light march toward the sun: near samples share the weather and keep the
						// detail, far ones only see the base shape
						var od = 0.0;
						// jittered along the light ray: its sampling pattern turns into noise the
						// temporal filter removes, instead of streaks across the cloud
						let lj = fract( jitter + 0.5 ) * 0.3 + 0.85;
${r}
						let sig = dens * cloudsParams.densityScale;
						// light optical depth (the local segment included); multiple scattering lowers the
						// effective extinction of the light
						let tau = ( od + dens * 6.0 ) * cloudsParams.densityScale;
						// single scattering (dual-lobe HG) through the true optical depth, one multiple
						// scattering octave (Wrenninge 2013: extinction and eccentricity lowered), and the
						// diffusion regime of a thick, non-absorbing cloud: diffuse light is transmitted
						// ~ 1 / (1 + 0.75 (1 - g) tau), so a sunlit surface reflects like a bright diffuser and
						// the shaded side stays grey, not black (the octave sum alone was ~4x too dark)
						// multiply scattered light builds up with height in the cloud (Nubis 'vertical
						// probability'): the lower parts are darker
						let msV = mix( 0.35, 1.0, smoothstep( 0.0, 0.45, b.y ) );
						let sun = phase.x * exp( -tau ) + ( phase.y * 0.6 * exp( tau * -0.3 )
							+ phase.z * ( CL_MS / pow2( 1.0 + 0.1 * tau ) ) + ph3 * exp( tau * -0.03 ) ) * msV;
						// skylight occlusion: two broad upward probes (125 m, 600 m) of the filtered density
						let pu1 = cloudsSheared( pr + vec3f( 0.0, 125.0, 0.0 ) ); let pu2 = cloudsSheared( pr + vec3f( 0.0, 600.0, 0.0 ) );
						let skyTau = ( clMeanDensity( cloudsBase( pu1, w ) ) * 250.0 + clMeanDensity( cloudsBase( pu2, cloudsWeather( pu2.xz ) ) ) * 700.0
							+ dens * 25.0 ) * cloudsParams.densityScale;
						let skyVis = 0.3 + 0.7 / ( skyTau * 0.35 + 1.0 );
						// darker bases (their direct light is scattered away by the cloud above)
						let baseShadow = mix( 0.55, 1.0, smoothstep( -0.1, 0.45, b.y ) );
						let depthP = pow( dens, mix( 0.5, 1.6, b.y ) ) * 0.95 + 0.05;
						let vertP = pow( smoothstep( 0.02, 0.2, b.y ), 0.8 ) * 0.85 + 0.15;
						let powder = mix( 1.0, depthP * vertP, powderK );
						// ambient: the sky lights the tops; the bases only see the dark sea and the
						// horizon (darker, bluer), and crevices of the detail noise are occluded
						let up = sat( b.y * 1.4 );
						let ambH = mix( vec3f( 0.45, 0.5, 0.58 ), vec3f( 1.0 ), sqrt( up ) ) * skyVis * ( er.y * 0.75 + 0.42 );
						// after sunset the tops stay lit longest
						let alt = pr.y + dot( pr.xz, pr.xz ) / ${W(2*ve)};
						let S = sunE * ( sun * powder * baseShadow * ( er.y * 0.5 + 0.5 ) * cloudsEarthShadow( light, alt, pr.xz ) ) + amb * ambH
							+ bounce * ( 1.0 - up );
						let Tstep = exp( - sig * ds );
						let tap = exp( t * ${W(-1/ze)} );
						let dT = T * ( 1.0 - Tstep );
						L += S * dT * tap;
						opac += dT * tap;
						tAcc += t * dT;
						wAcc += dT;
						T *= Tstep;
					}
				}

				t += ds;
				if ( fineSteps == 0 ) {
					t = cloudsSnapCoarse${e}( t, true, jitter, k0 );
				}
			}
		}
	}

	var m: CloudsMarch;
	m.depth = select( t0 + 4000.0, tAcc / max( wAcc, 1e-4 ), wAcc > 1e-4 );
	// aerial perspective: the haze in front of distant clouds shows sky light where the cloud
	// hides the sky (sky luminance times the hidden fraction not reached by the cloud's light)
	// the march stops at 98.5% opacity: the rest counts as opaque (the sun disc must not shine through)
	let Tc = sat( ( T - 0.015 ) / 0.985 );
	let haze = 1.0 - Tc - opac;
	m.L = L + atmosphereSkyLuminance( rd ) * max( haze, 0.0 );
	m.T = Tc;
	return m;
}
`}var G=e=>{let t=Number(e).toString();return/[.eE]/.test(t)?t:t+`.0`},Ye=Math.PI/180,Xe={atmosphere:{multipleScattering:.99},shape:{altitude:4e3,thickness:5200,density:.019,coverage:.49,horizonCoverageStart:2e4,horizonCoverageRamp:45e3,horizonCoverageAmount:.12,edgeSoftness:.095,edgeSoftnessFalloff:1,weatherScale:29e3,baseScale:7500,baseStrength:.69,erosionScaleBaseMultiplier:.13,erosionStrengthBase:.24,erosionStrengthPeak:2.15,erosionShape:1,baseWeatherStrength:.54,baseWeatherHeightStart:0,baseWeatherHeightEnd:.13},lighting:{scatteringAlbedo:1,powderStrength:.7,ambientIntensity:.7,groundBounceAlbedo:[.009134058699157796,.015208514418949472,.018500220124016652],baseShadowStrength:.88,baseShadowHeight:.13,moonGain:.65},wind:{speed:12,evolutionSpeed:60.8*12/89,skew:1750},fade:{hazeDensityScale:.62,horizonMeltStart:25e3,horizonMeltEnd:45e3},weather:{resolution:1024,mainMass:[4,5,0,1.32],detail:[6,6,1,.13],coverage:.26}},Ze={historyDivisor:2,lattice:4,maxSteps:256,lightTaps:6,stepMeters:25,fullLightingAlpha:.5,lightReuseSteps:3,historyWeight:.9},Qe=512,$e=160,et=4,tt=256,nt=3e4,K=()=>[0,0,0,0],rt=`
const SC_EARTH: f32 = 6371.0;
const SC_FAR: f32 = 250000.0;
const SC_AP_DIST: f32 = ${G(nt)};

fn scRay( uv: vec2f ) -> vec3f {
	let ndc = vec2f( uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0 );
	return normalize( scf.forward.xyz + scf.right.xyz * ( ndc.x * scf.right.w * scf.position.w )
		+ scf.up.xyz * ( ndc.y * scf.position.w ) );
}
fn scSourceUV( pixel: vec2f ) -> vec2f {
	return ( pixel * scf.sampling.z + scf.sampling.xy + 0.5 ) / scf.viewport.zw;
}
fn scProjectPrevious( p: vec3f ) -> vec3f {
	let v = p - scf.previousPosition.xyz;
	let z = dot( v, scf.previousForward.xyz );
	let denom = max( z, 0.001 ) * scf.previousPosition.w;
	return vec3f( vec2f( dot( v, scf.previousRight.xyz ) / ( denom * scf.previousRight.w ),
		-dot( v, scf.previousUp.xyz ) / denom ) * 0.5 + 0.5, z );
}
fn scHG( mu: f32, g: f32 ) -> f32 {
	let d = max( 1.0 + g * g - 2.0 * g * mu, 0.001 );
	return ( 1.0 - g * g ) / ( 4.0 * PI * d * sqrt( d ) );
}
// normalized droplet phase: 80% forward / 20% backscatter; each higher order halves the asymmetry
fn scPhases( mu: f32 ) -> vec3f {
	return vec3f( scHG( mu, 0.8 ), scHG( mu, 0.4 ), scHG( mu, 0.2 ) ) * 0.8
		+ vec3f( scHG( mu, -0.2 ), scHG( mu, -0.1 ), scHG( mu, -0.05 ) ) * 0.2;
}

// ---- density (sky-pro density.wgsl)
struct ScCandidate {
	conservative: f32, edge: f32, top: f32, floorMask: f32,
	shellHeight: f32, localHeight: f32, coverage: f32, position: vec3f,
};
fn scShellHeight( p: vec3f ) -> f32 {
	let horizontal = p.xz - scf.position.xz;
	// parabolic radial height avoids subtracting two ~6,371,000 m f32 values
	let altitude = p.y + dot( horizontal, horizontal ) / ( 2.0 * SC_EARTH * 1000.0 );
	return ( altitude - scs.shell.x ) / scs.shell.y;
}
fn scConeLod( footprint: f32, scale: f32 ) -> f32 { return max( 0.0, log2( max( footprint * 64.0 / scale, 1.0 ) ) ); }
fn scCandidate( p: vec3f, coverage: f32, lod: f32 ) -> ScCandidate {
	let h = scShellHeight( p );
	var result: ScCandidate;
	result.conservative = 0.0;
	if ( h < -0.1 || h > 1.3 || coverage <= 0.0 ) { return result; }
	let windDirection = scs.wind.xy;
	let shapePosition = p - vec3f( scf.wind.x, 0.0, scf.wind.y )
		- vec3f( windDirection.x, 0.0, windDirection.y ) * ( scs.wind.z * max( h, 0.0 ) - scf.wind.z );
	let weather = textureSampleLevel( scWeatherMap, smpLinearRepeat, ( p.xz - scf.wind.xy ) / scs.shape.x, 0.0 ).r;
	let edge = max( scs.base.y * exp2( -max( h, 0.0 ) * scs.base.z ), 0.0001 );
	// an all-one noise sample bounds top dilation; a failed bound avoids the volume fetch
	let maximumTop = weather + coverage - 1.0 + 1.34 * scs.shape.z * coverage;
	if ( maximumTop < h - edge ) { return result; }
	let required = ( 1.0 - smoothstep( scs.base.w, max( scs.erosion.w, scs.base.w + 0.001 ), h ) ) * scs.base.x;
	let floorMask = smoothstep( required - 0.1, required, weather );
	if ( floorMask <= 0.0 ) { return result; }
	let baseSample = textureSampleLevel( scNoise, smpLinearRepeat, shapePosition / scs.shape.y, lod ).rgb;
	let dilation = dot( baseSample, vec3f( 0.7, 0.41, 0.23 ) ) * scs.shape.z;
	let top = weather + coverage - 1.0 + dilation * coverage;
	result.conservative = smoothstep( -edge, edge, top - h ) * smoothstep( -edge, edge, h ) * floorMask;
	result.edge = edge; result.top = top; result.floorMask = floorMask;
	result.shellHeight = h; result.localHeight = clamp( h / max( top, 0.001 ), 0.0, 1.0 );
	result.coverage = coverage; result.position = shapePosition;
	return result;
}
fn scErodedDensity( c: ScCandidate, lod: f32 ) -> f32 {
	if ( c.conservative <= 0.0 ) { return 0.0; }
	let strength = mix( scs.erosion.x, scs.erosion.y, c.localHeight );
	let maximumErosion = 0.173 * strength * c.coverage;
	if ( min( c.top - c.shellHeight, c.shellHeight ) >= maximumErosion + c.edge ) { return c.floorMask; }
	let s = textureSampleLevel( scNoise, smpLinearRepeat, c.position / ( scs.shape.y * scs.shape.w ), lod ).rgb;
	let field = mix( 1.0 - s, s, scs.erosion.z );
	let erosion = dot( field, vec3f( 0.113, 0.04, 0.02 ) ) * strength * c.coverage;
	return smoothstep( -c.edge, c.edge, c.top - erosion - c.shellHeight )
		* smoothstep( -c.edge, c.edge, c.shellHeight - erosion ) * c.floorMask;
}
fn scLightDensity( p: vec3f, coverage: f32, lods: vec2f, cheap: bool ) -> f32 {
	let c = scCandidate( p, coverage, lods.x );
	if ( cheap ) { return c.conservative; }
	return scErodedDensity( c, lods.y );
}
fn scShellRoots( direction: vec3f, altitude: f32, originHeight: f32 ) -> vec2f {
	let radius = SC_EARTH * 1000.0;
	let b = ( radius + originHeight ) * direction.y;
	let c = ( originHeight - altitude ) * ( 2.0 * radius + originHeight + altitude );
	let h = b * b - c;
	if ( h < 0.0 ) { return vec2f( -1.0 ); }
	let q = -b - select( -sqrt( h ), sqrt( h ), b >= 0.0 );
	let other = c / select( -0.0001, q, abs( q ) > 0.0001 );
	return vec2f( min( q, other ), max( q, other ) );
}
fn scCloudInterval( dir: vec3f, originHeight: f32 ) -> vec2f {
	let inner = scShellRoots( dir, scs.shell.x, originHeight );
	let outer = scShellRoots( dir, scs.shell.x + scs.shell.y, originHeight );
	var start = 0.0; var end = min( outer.y, SC_FAR );
	if ( outer.y <= 0.0 ) { return vec2f( 0.0 ); }
	if ( originHeight < scs.shell.x ) { start = max( inner.y, 0.0 ); }
	else {
		if ( originHeight > scs.shell.x + scs.shell.y ) { start = max( outer.x, 0.0 ); }
		if ( inner.x >= 0.0 ) { end = min( end, inner.x ); }
	}
	let ground = scShellRoots( dir, 0.0, originHeight );
	if ( ground.x > 0.0 ) { end = min( end, ground.x ); }
	return vec2f( start, end );
}
`,it=`
fn scCoverageAt( t: f32 ) -> f32 {
	return scs.shell.w + scs.horizon.z * smoothstep( scs.horizon.x, scs.horizon.x + max( scs.horizon.y, 1.0 ), t );
}
fn scHeightAlongRay( t: f32, dir: vec3f, originHeight: f32 ) -> f32 {
	let altitude = originHeight + dir.y * t + dot( dir.xz, dir.xz ) * t * t / ( 2.0 * SC_EARTH * 1000.0 );
	return ( altitude - scs.shell.x ) / scs.shell.y;
}
fn scCellIsEmpty( t: f32, end: f32, dir: vec3f, originHeight: f32, maximumWeather: f32 ) -> bool {
	let turningPoint = -dir.y * SC_EARTH * 1000.0 / max( dot( dir.xz, dir.xz ), 0.000001 );
	let minHeight = scHeightAlongRay( clamp( turningPoint, t, end ), dir, originHeight );
	let maxHeight = max( scHeightAlongRay( t, dir, originHeight ), scHeightAlongRay( end, dir, originHeight ) );
	let coverage = scCoverageAt( end );
	let maximumTop = maximumWeather + coverage - 1.0 + 1.34 * scs.shape.z * coverage;
	let edgeHeight = select( maxHeight, minHeight, scs.base.z >= 0.0 );
	let edge = max( scs.base.y * exp2( -max( edgeHeight, 0.0 ) * scs.base.z ), 0.0001 );
	let required = ( 1.0 - smoothstep( scs.base.w, max( scs.erosion.w, scs.base.w + 0.001 ), maxHeight ) ) * scs.base.x;
	return maximumTop < minHeight - edge || maximumWeather <= required - 0.1;
}
fn scLightOpticalDepth( p: vec3f, coverage: f32, lods: vec2f, cheap: bool ) -> f32 {
	var opticalDepth = 0.0;
	for ( var i = 1u; i < 8u; i++ ) {
		if ( i >= u32( scf.march.z ) ) { break; }
		let tap = scf.lightOffsets[ i ];
		opticalDepth += scLightDensity( p + tap.xyz, coverage, max( lods, scf.lightLods[ i ].xy ), cheap ) * tap.w * scs.shell.z;
		if ( opticalDepth >= 32.0 ) { break; }
	}
	return opticalDepth;
}
fn scLightEnergy( opticalDepth: f32, phase: vec3f ) -> f32 {
	let quarter = exp( -opticalDepth * 0.25 );
	let halfT = quarter * quarter;
	return dot( vec3f( halfT * halfT, halfT * 0.5, quarter * 0.25 ), phase );
}

// Tidewater's sky (the atmosphere's sky view LUT; the night sky's ambient)
fn scSky( dir: vec3f ) -> vec3f {
	return atmosphereSkyLuminance( dir ) + frame.skyIrradiance * frame.night;
}
// key light: the sun while it is the app's key light, seen from cloud altitude, else the moon
fn scDirect() -> vec3f {
	let isMoon = dot( frame.sunDir, atmosphereParams.sunDir ) < 0.9999;
	let sunE = atmosphereSampleTransmittance( 6360.0 + scs.shell.x * 0.001, frame.sunDir.y ) * atmosphereParams.sunIlluminance;
	return select( sunE, frame.sunColor, isMoon );
}

struct ScMarch { color: vec3f, alpha: f32, depth: f32, steps: u32 };

fn scMarch( origin: vec3f, dir: vec3f, dither: f32, pixelConeAngle: f32, stepConeAngle: f32, maxSteps: u32, useBounds: bool ) -> ScMarch {
	var out: ScMarch;
	out.color = vec3f( 0.0 ); out.alpha = 0.0; out.depth = SC_FAR; out.steps = 0u;
	let interval = scCloudInterval( dir, origin.y );
	var color = vec3f( 0.0 ); var transmission = 1.0; var weightedDepth = 0.0;
	var steps = 0u;
	if ( interval.y > interval.x && scs.shell.w > 0.0 && scs.shell.z > 0.0 ) {
		let L = frame.sunDir;
		let lightCosine = dot( dir, L );
		let phase = scPhases( lightCosine );
		let direct = scDirect();
		let zenith = scSky( vec3f( 0.0, 1.0, 0.0 ) );
		let horizon = scSky( normalize( vec3f( L.x, 0.03, L.z ) + vec3f( 1e-5, 0.0, 0.0 ) ) );
		let bounce = scs.bounce.rgb * direct * max( L.y, 0.0 );
		var t = interval.x + dither * scf.march.x;
		var coarse = true; var emptyRun = 0u; var accumulatedDepth = 0.0;
		var refineEnd = -1.0;
		var cellEnd = -1.0; var cellStart = -1.0; var maximumWeather = 1.0;
		var shadowAt = -SC_FAR; var shadowDensity = -1.0; var shadowTau = 0.0; var skyTau = 0.0; var shadowCheap = false;
		let hasDirectLight = max( direct.x, max( direct.y, direct.z ) ) > 0.00001;
		for ( var i = 0u; i < maxSteps; i++ ) {
			if ( t >= interval.y || transmission < 0.003 ) { break; }
			steps++;
			if ( coarse && useBounds ) {
				if ( t >= cellEnd || t < cellStart ) {
					let size = vec2i( textureDimensions( scWeatherBounds ) );
					let grid = ( origin.xz + dir.xz * t - scf.wind.xy ) / scs.shape.x * vec2f( size );
					let cell = vec2i( floor( grid ) );
					maximumWeather = textureLoad( scWeatherBounds, ( ( cell % size ) + size ) % size, 0 ).r;
					let distance = select( fract( grid ), 1.0 - fract( grid ), dir.xz >= vec2f( 0.0 ) )
						/ max( abs( dir.xz ) * vec2f( size ) / scs.shape.x, vec2f( 0.0000001 ) );
					cellStart = t; cellEnd = min( interval.y, t + max( min( distance.x, distance.y ), 0.05 ) );
				}
				if ( scCellIsEmpty( t, cellEnd, dir, origin.y, maximumWeather ) ) { t = cellEnd + 0.05; continue; }
			}
			let footprint = t * pixelConeAngle;
			let fineStep = max( scf.march.x, t * stepConeAngle * 1.5 );
			let p = origin + dir * t;
			let coverage = scCoverageAt( t );
			let baseLod = scConeLod( footprint, scs.shape.y );
			let c = scCandidate( p, coverage, baseLod );
			let erosionLod = scConeLod( footprint, scs.shape.y * scs.shape.w );
			if ( coarse ) {
				if ( c.conservative > 0.0 ) {
					if ( scErodedDensity( c, erosionLod ) > 0.0 ) {
						refineEnd = t;
						t = max( interval.x, t - fineStep * 4.0 ) + fineStep;
						t = min( t, refineEnd );
						coarse = false; emptyRun = 0u;
						continue;
					}
				}
				t += fineStep * 4.0;
				continue;
			}
			let density = scErodedDensity( c, erosionLod );
			if ( density <= 0.0 ) {
				shadowAt = -SC_FAR;
				emptyRun++;
				if ( t < refineEnd ) { t = min( t + fineStep, refineEnd ); continue; }
				if ( emptyRun >= 4u ) { coarse = true; }
				t += select( fineStep, fineStep * 4.0, coarse ); continue;
			}
			emptyRun = 0u; refineEnd = -1.0;
			let sigmaT = density * scs.shell.z;
			let surfaceStep = clamp( 0.5 / max( sigmaT, 0.000001 ), fineStep * 0.15, fineStep );
			let stepLength = min( mix( surfaceStep, fineStep * 3.0, smoothstep( 1.0, 3.0, accumulatedDepth ) ), interval.y - t );
			let height = clamp( c.shellHeight, 0.0, 1.0 );
			let baseShadow = mix( 1.0, mix( 0.15, 1.0, smoothstep( 0.0, max( scs.shadow.y, 0.001 ), height ) ), scs.shadow.x );
			// darken thin margins away from the sun; keep the forward scattered silver linings
			let powderWeight = scs.cloudLight.y * ( 1.0 - smoothstep( 0.2, 0.95, lightCosine ) );
			let powder = mix( 1.0, 1.0 - exp( -density * 2.0 ), powderWeight );
			var energy = 0.0;
			let cheap = ( 1.0 - transmission ) >= scf.march.w;
			let reuseDistance = min( fineStep * scf.display.y, max( 20.0, scs.shape.y * scs.shape.w * 0.03 ) );
			if ( abs( t - shadowAt ) >= reuseDistance || abs( density - shadowDensity ) > 0.08 || cheap != shadowCheap ) {
				let lods = vec2f( baseLod, erosionLod );
				if ( hasDirectLight ) { shadowTau = scLightOpticalDepth( p, coverage, lods, cheap ); }
				let skyLods = lods + vec2f( 1.0 );
				skyTau = ( scLightDensity( p + vec3f( 0.0, 125.0, 0.0 ), coverage, skyLods, true ) * 250.0
					+ scLightDensity( p + vec3f( 0.0, 600.0, 0.0 ), coverage, skyLods, true ) * 700.0 ) * scs.shell.z;
				shadowAt = t; shadowDensity = density; shadowCheap = cheap;
			}
			if ( hasDirectLight ) {
				energy = scLightEnergy( shadowTau + sigmaT * scf.lightOffsets[ 0 ].w, phase );
			}
			let skyVisibility = 0.2 + 0.8 / ( 1.0 + ( skyTau + sigmaT * 25.0 ) * 0.35 );
			let ambient = ( mix( mix( zenith, horizon, 0.55 ), zenith, sqrt( height ) ) * skyVisibility + bounce * ( 1.0 - height ) )
				* scs.cloudLight.z * ( 1.0 + scs.cloudLight.w );
			let light = ( direct * energy * powder * baseShadow + ambient ) * scs.cloudLight.x;
			let stepT = exp( -sigmaT * stepLength );
			let alpha = transmission * ( 1.0 - stepT );
			color += alpha * light; weightedDepth += alpha * t;
			transmission *= stepT; accumulatedDepth += sigmaT * stepLength; t += stepLength;
		}
	}
	let alpha = 1.0 - transmission;
	var depth = SC_FAR;
	if ( alpha > 0.0 ) {
		depth = weightedDepth / alpha;
		// aerial perspective (distance toward the sky behind), then the far melt into the sky
		let sky = scSky( dir );
		let ap = exp( -depth / SC_AP_DIST );
		color = color * ap + sky * alpha * ( 1.0 - ap );
		let melt = smoothstep( scs.fade.y, max( scs.fade.z, scs.fade.y + 1.0 ), depth );
		color = mix( color, sky * alpha, melt );
	}
	out.color = color; out.alpha = alpha; out.depth = depth; out.steps = steps;
	return out;
}
`,at=`
fn scHash33( cell: vec3u ) -> vec3u {
	var p = cell * 1664525u + 1013904223u;
	p.x += p.y * p.z; p.y += p.z * p.x; p.z += p.x * p.y;
	p = p ^ ( p >> vec3u( 16u ) );
	p.x += p.y * p.z; p.y += p.z * p.x; p.z += p.x * p.y;
	return p;
}
fn scGradient( cell: vec3i, period: i32, offset: vec3f ) -> f32 {
	let wrapped = vec3u( ( ( cell % vec3i( period ) ) + vec3i( period ) ) % vec3i( period ) );
	let h = ( scHash33( wrapped ).x >> 24u ) & 15u;
	let u = select( offset.y, offset.x, h < 8u );
	let v = select( select( offset.z, offset.x, h == 12u || h == 14u ), offset.y, h < 4u );
	return select( -u, u, ( h & 1u ) == 0u ) + select( -v, v, ( h & 2u ) == 0u );
}
fn scPerlin( p: vec3f, period: i32 ) -> f32 {
	let cell = vec3i( floor( p ) ); let fr = fract( p ); let w = fr * fr * fr * ( fr * ( fr * 6.0 - 15.0 ) + 10.0 );
	return mix( mix( mix( scGradient( cell, period, fr ), scGradient( cell + vec3i( 1, 0, 0 ), period, fr - vec3f( 1, 0, 0 ) ), w.x ),
		mix( scGradient( cell + vec3i( 0, 1, 0 ), period, fr - vec3f( 0, 1, 0 ) ), scGradient( cell + vec3i( 1, 1, 0 ), period, fr - vec3f( 1, 1, 0 ) ), w.x ), w.y ),
		mix( mix( scGradient( cell + vec3i( 0, 0, 1 ), period, fr - vec3f( 0, 0, 1 ) ), scGradient( cell + vec3i( 1, 0, 1 ), period, fr - vec3f( 1, 0, 1 ) ), w.x ),
		mix( scGradient( cell + vec3i( 0, 1, 1 ), period, fr - vec3f( 0, 1, 1 ) ), scGradient( cell + vec3i( 1, 1, 1 ), period, fr - vec3f( 1, 1, 1 ) ), w.x ), w.y ), w.z );
}
fn scFbm( uv: vec2f, profile: vec4f ) -> f32 {
	var frequency = max( 1.0, round( profile.x ) ); var weight = 0.5;
	var sum = 0.0; var weights = 0.0;
	for ( var i = 0u; i < u32( profile.y ); i++ ) {
		sum += scPerlin( vec3f( uv, profile.z * 13.37 + 0.5 ) * frequency, i32( frequency ) ) * weight;
		weights += weight; weight *= 0.5; frequency *= 2.0;
	}
	return sum / max( weights, 0.001 ) * 0.5 + 0.5;
}
`,ot=class{constructor(t,r){this.renderer=t,this.atmosphere=r;let i=Xe,a=i.shape,o=i.lighting;this.frameBlock=new n(`SkyCloudFrame`,{position:[`vec4f`,K()],right:[`vec4f`,K()],up:[`vec4f`,K()],forward:[`vec4f`,K()],previousPosition:[`vec4f`,K()],previousRight:[`vec4f`,K()],previousUp:[`vec4f`,K()],previousForward:[`vec4f`,K()],viewport:[`vec4f`,K()],sampling:[`vec4f`,K()],clock:[`vec4f`,K()],wind:[`vec4f`,K()],windDelta:[`vec4f`,K()],march:[`vec4f`,K()],temporal:[`vec4f`,K()],display:[`vec4f`,K()],pano:[`vec4f`,K()],shadow:[`vec4f`,K()],lightOffsets:[`vec4f[8]`,new Float32Array(32)],lightLods:[`vec4f[8]`,new Float32Array(32)]},{label:`sky clouds frame`}),this.settingsBlock=new n(`SkyCloudSettings`,{shell:[`vec4f`,[a.altitude,a.thickness,a.density,a.coverage]],shape:[`vec4f`,[a.weatherScale,a.baseScale,a.baseStrength,a.erosionScaleBaseMultiplier]],erosion:[`vec4f`,[a.erosionStrengthBase,a.erosionStrengthPeak,a.erosionShape,a.baseWeatherHeightEnd]],base:[`vec4f`,[a.baseWeatherStrength,a.edgeSoftness,Math.log2(Math.max(a.edgeSoftnessFalloff,.001))*a.thickness*.001,a.baseWeatherHeightStart]],horizon:[`vec4f`,[a.horizonCoverageStart,a.horizonCoverageRamp,a.horizonCoverageAmount,0]],cloudLight:[`vec4f`,[o.scatteringAlbedo,o.powderStrength,o.ambientIntensity,i.atmosphere.multipleScattering]],shadow:[`vec4f`,[o.baseShadowStrength,o.baseShadowHeight,o.moonGain,0]],bounce:[`vec4f`,[...o.groundBounceAlbedo,0]],wind:[`vec4f`,[0,1,i.wind.skew,0]],fade:[`vec4f`,[i.fade.hazeDensityScale,i.fade.horizonMeltStart,i.fade.horizonMeltEnd,0]],weatherMass:[`vec4f`,i.weather.mainMass.slice()],weatherDetail:[`vec4f`,i.weather.detail.slice()],weather:[`vec4f`,[i.weather.coverage,0,0,0]]},{label:`sky clouds settings`}),this.F=this.frameBlock.fields,this.S=this.settingsBlock.fields,this.coverage={value:a.coverage},this.resolutionScale=1,this.outputSize=null,this.noise=new e({label:`cloud shape noise 64³`,width:64,height:64,depth:64,dimension:`3d`,format:`rgba8unorm`,usage:[`sample`,`copyDst`]}),this.blue=new e({label:`cloud blue noise`,width:64,height:64,format:`r8unorm`,usage:[`sample`,`copyDst`]});let s=i.weather.resolution;this.weatherMap=new e({label:`cloud weather`,width:s,height:s,format:`rgba8unorm`,usage:[`sample`,`storage`]}),this.weatherBounds=new e({label:`cloud weather bounds`,width:64,height:64,format:`rgba8unorm`,usage:[`sample`,`storage`]});let c=(t,n=4,r=4,i=`rgba16float`)=>new e({label:t,width:n,height:r,format:i,usage:[`sample`,`storage`]});this.source=c(`cloud radiance`),this.sourceMeta=c(`cloud depth + cost`),this.colors=[c(`cloud history A`),c(`cloud history B`)],this.metas=[c(`cloud history meta A`),c(`cloud history meta B`)],this.panorama=c(`cloud panorama`,Qe,$e),this.shadowMap=c(`cloud shadow`,tt,tt,`r32float`),this._pp=0,this.viewTex=this.colors[0],this.ready=this._loadNoise(),this._buildModules(),this._buildKernels(),this._w=0,this._h=0,this._scale=1,this.sourceWidth=1,this.sourceHeight=1,this.historyWidth=1,this.historyHeight=1,this.frameIndex=0,this.historyValid=!1,this.weatherDirty=!0,this.panoWarm=!0,this._windX=0,this._windZ=0,this._evolution=0,this._elapsed=0,this._prevCam=null,this._prevLight=new x,this._lastCoverage=-1}async _loadNoise(){let e=async e=>{let t=await fetch(`https://dgreenheck.github.io/tidewater/clouds/`+e);if(!t.ok)throw Error(`clouds: ${e} HTTP ${t.status}`);return t},[t,n]=await Promise.all([e(`baseShape64.bin`),e(`blueNoise.bin`)]),r=new Uint8Array(await new Response(t.body.pipeThrough(new DecompressionStream(`gzip`))).arrayBuffer()),i=new DataView(r.buffer,r.byteOffset,r.byteLength);if(i.getUint32(0,!0)!==828004942)throw Error(`clouds: bad noise blob`);let a=[i.getUint16(6,!0),i.getUint16(8,!0),i.getUint16(10,!0)],o=i.getUint8(12),s=this.noise;s.gpu=y.device.createTexture({label:s.label,dimension:`3d`,size:a,mipLevelCount:o,format:`rgba8unorm`,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST}),s.mipsOption=o,s._views.clear(),s.version++;let c=16;for(let e=0;e<o;e++){let t=a.map(t=>Math.max(1,t>>e)),n=t[0]*t[1]*t[2]*4;y.queue.writeTexture({texture:s.gpu,mipLevel:e},r,{offset:c,bytesPerRow:t[0]*4,rowsPerImage:t[1]},t),c+=n}this.blue.upload(new Uint8Array(await n.arrayBuffer()))}_buildModules(){let e=this.atmosphere;this.uniformModule=new j({name:`skyCloudsUniforms`,deps:[t],bindings:{scf:{uniform:this.frameBlock},scs:{uniform:this.settingsBlock}}}),this.coreModule=new j({name:`skyCloudsCore`,deps:[this.uniformModule],bindings:{scNoise:{texture:this.noise},scWeatherMap:{texture:this.weatherMap}},code:rt}),this.marchModule=new j({name:`skyCloudsMarch`,deps:[this.coreModule,e.module,e.transmittanceModule],bindings:{scWeatherBounds:{texture:this.weatherBounds}},code:it}),this.params=new n(`CloudsParams`,{viewRight:[`vec3f`,new x(1,0,0)],viewUp:[`vec3f`,new x(0,1,0)],viewFwd:[`vec3f`,new x(0,0,-1)],viewTan:[`vec2f`,new h(1,1)],viewValid:[`f32`,0],shadowCenter:[`vec2f`,new h],shadowSize:[`f32`,12e3],shadowStrength:[`f32`,.85]},{label:`clouds`});let r=this.params.fields;this.viewCam={right:r.viewRight,up:r.viewUp,fwd:r.viewFwd,tan:r.viewTan},this.viewValid=r.viewValid,this.shadowCenter=r.shadowCenter,this.shadowSize=r.shadowSize,this.shadowStrength=r.shadowStrength,this.shadowModule=new j({name:`cloudsShadow`,deps:[t],uniforms:this.params,uniformName:`cloudsParams`,bindings:{cloudsShadowMap:{texture:this.shadowMap}},code:`
// cloud shadow transmittance (1 = clear) at a world position. Manual bilinear filtering of an
// unfilterable texture: costs no sampler in the (sampler hungry) scene materials.
fn cloudsShadowTap( i: vec2i ) -> f32 { return textureLoad( cloudsShadowMap, clamp( i, vec2i( 0 ), vec2i( 255 ) ), 0 ).x; }
// (the last lookup is remembered: the scene lighting hooks ask for the same point several times)
var<private> cloudsShadowMemoXZ: vec2f = vec2f( 3.0e38 );
var<private> cloudsShadowMemo: f32 = 1.0;
fn cloudsShadow( worldXZ: vec2f ) -> f32 {
	if ( all( worldXZ == cloudsShadowMemoXZ ) ) { return cloudsShadowMemo; }
	cloudsShadowMemoXZ = worldXZ;
	cloudsShadowMemo = _cloudsShadow( worldXZ );
	return cloudsShadowMemo;
}
fn _cloudsShadow( worldXZ: vec2f ) -> f32 {
	let uv = ( worldXZ - cloudsParams.shadowCenter ) / cloudsParams.shadowSize + 0.5;
	let st = uv * ${G(tt)} - 0.5;
	let i0 = vec2i( floor( st ) );
	let fr = fract( st );
	let s = mix( mix( cloudsShadowTap( i0 ), cloudsShadowTap( i0 + vec2i( 1, 0 ) ), fr.x ), mix( cloudsShadowTap( i0 + vec2i( 0, 1 ) ), cloudsShadowTap( i0 + vec2i( 1, 1 ) ), fr.x ), fr.y );
	let e = abs( uv - 0.5 );
	let inside = smoothstep( 0.5, 0.42, max( e.x, e.y ) );
	return mix( 1.0, s, cloudsParams.shadowStrength * inside );
}
`}),this.module=new j({name:`clouds`,deps:[t,this.shadowModule],uniforms:this.params,uniformName:`cloudsParams`,bindings:{cloudsPanorama:{texture:this.panorama},cloudsView:{texture:()=>this.viewTex}},code:`
// vec4( rgb in-scattered radiance, a transmittance ) for a view direction (panorama)
fn cloudsSample( dir: vec3f ) -> vec4f {
	let az = atan2( dir.z, dir.x );
	let u = fract( az / ${G(2*Math.PI)} );
	let elev = - acos( clamp( dir.y, -1.0, 1.0 ) ) + ${G(Math.PI/2)};
	let t = clamp( ( elev + ${G(4*Ye)} ) / ${G(94*Ye)}, 0.0, 1.0 );
	let s = textureSampleLevel( cloudsPanorama, smpLinearRepeat, vec2f( u, sqrt( t ) ), 0.0 );
	let below = smoothstep( -0.07, -0.03, dir.y );
	return vec4f( s.rgb * below, mix( 1.0, s.a, below ) );
}

// Transmittance for the sun's disc behind the clouds. The cloud march stops once less than 0.3 % of
// the light gets through and reports that remainder, which (noisy from frame to frame) let a
// clamped sun disc of 2500x the sky shine and sparkle through thick cloud: below ~0.4 % it is dark.
fn cloudsSunTransmittance( T: f32 ) -> f32 { return T * smoothstep( 0.004, 0.04, T ); }

// The main view's clouds: the temporally reconstructed half resolution history, looked up with the
// camera it was resolved for; outside it (or before any trace) the panorama
fn cloudsSampleView( dir: vec3f ) -> vec4f {
	let x = dot( dir, cloudsParams.viewRight );
	let y = dot( dir, cloudsParams.viewUp );
	let z = dot( dir, cloudsParams.viewFwd );
	let uv = vec2f( x / max( z, 1e-4 ) / cloudsParams.viewTan.x * 0.5 + 0.5, 0.5 - y / max( z, 1e-4 ) / cloudsParams.viewTan.y * 0.5 );
	let inside = cloudsParams.viewValid > 0.5 && z > 0.01 && all( uv >= vec2f( 0.0 ) ) && all( uv <= vec2f( 1.0 ) );
	if ( inside ) {
		let v = max( textureSampleLevel( cloudsView, smpLinearClamp, uv, 0.0 ), vec4f( 0.0 ) );
		let above = smoothstep( -0.05, -0.03, dir.y );
		return vec4f( v.rgb * above, 1.0 - min( v.a, 1.0 ) * above );
	}
	return cloudsSample( dir );
}
`})}_buildKernels(){let e=`@compute @workgroup_size( WG_X, WG_Y, WG_Z ) fn main( @builtin( global_invocation_id ) id: vec3u )`,t=(e,t,n,r)=>new A({label:e,modules:t,bindings:n,code:r,workgroupSize:[8,8,1]});this.weatherKernel=t(`Cloud Weather`,[this.uniformModule],{scOut:{storageTexture:this.weatherMap}},at+`
${e} {
	let size = textureDimensions( scOut );
	if ( any( id.xy >= size ) ) { return; }
	let uv = vec2f( id.xy ) / vec2f( size );
	let mass = clamp( ( scFbm( uv, scs.weatherMass ) - 0.5 ) * scs.weatherMass.w + 0.5, 0.0, 1.0 );
	let detail = ( scFbm( uv, scs.weatherDetail ) * 2.0 - 1.0 ) * scs.weatherDetail.w;
	textureStore( scOut, id.xy, vec4f( clamp( mass + detail + scs.weather.x - 0.5, 0.0, 1.0 ), 0.0, 0.0, 1.0 ) );
}`),this.boundsKernel=t(`Cloud Weather Bounds`,[this.coreModule],{scOut:{storageTexture:this.weatherBounds}},`
${e} {
	let size = textureDimensions( scOut );
	if ( any( id.xy >= size ) ) { return; }
	let sourceSize = vec2i( textureDimensions( scWeatherMap ) );
	let scale = vec2f( sourceSize ) / vec2f( size );
	// both bilinear neighbours at cell boundaries, including the repeat seam
	let lo = vec2i( floor( vec2f( id.xy ) * scale - 0.5 ) );
	let hi = vec2i( ceil( vec2f( id.xy + 1u ) * scale - 0.5 ) );
	var maximum = 0.0;
	for ( var y = lo.y; y <= hi.y; y++ ) {
		for ( var x = lo.x; x <= hi.x; x++ ) {
			let p = ( ( vec2i( x, y ) % sourceSize ) + sourceSize ) % sourceSize;
			maximum = max( maximum, textureLoad( scWeatherMap, p, 0 ).r );
		}
	}
	textureStore( scOut, id.xy, vec4f( min( 1.0, maximum + 1.0 / 255.0 ), 0.0, 0.0, 1.0 ) );
}`),this.traceKernel=t(`Clouds Trace`,[this.marchModule],{scBlue:{texture:this.blue},scOutColor:{storageTexture:this.source},scOutMeta:{storageTexture:this.sourceMeta}},`
${e} {
	let size = textureDimensions( scOutColor );
	if ( any( id.xy >= size ) ) { return; }
	let uv = scSourceUV( vec2f( id.xy ) );
	let dir = scRay( uv );
	let noise = textureLoad( scBlue, vec2i( id.xy % 64u ), 0 ).r;
	let dither = select( 0.5, fract( noise + scf.clock.x * 0.61803398875 ), scf.temporal.x > 0.0 );
	let pixelConeAngle = 2.0 * scf.position.w / scf.viewport.y;
	let stepConeAngle = 2.0 * scf.position.w / scf.viewport.w;
	let m = scMarch( scf.position.xyz, dir, dither, pixelConeAngle, stepConeAngle, u32( scf.march.y ), scf.display.y > 0.0 );
	textureStore( scOutColor, id.xy, vec4f( m.color, m.alpha ) );
	// km depth fits half float; the metadata also records the normalized primary sample cost
	textureStore( scOutMeta, id.xy, vec4f( m.depth * 0.001, 1.0, f32( m.steps ) / scf.march.y, 0.0 ) );
}`);let n=()=>this.colors[this._pp],r=()=>this.metas[this._pp],i=()=>this.colors[1-this._pp],a=()=>this.metas[1-this._pp];this.temporalKernel=new A({label:`Clouds Resolve`,modules:[this.coreModule],workgroupSize:[8,8,1],bindings:{scCurrentColor:{texture:this.source},scCurrentMeta:{texture:this.sourceMeta},scPreviousColor:{texture:i},scPreviousMeta:{texture:a},scOutputColor:{storageTexture:n},scOutputMeta:{storageTexture:r}},code:`
var<workgroup> scTileColor: array<vec4f, 121>;
var<workgroup> scTileMeta: array<vec4f, 121>;
fn scSourceClamp( p: vec2i ) -> vec2i { return clamp( p, vec2i( 0 ), vec2i( textureDimensions( scCurrentColor ) ) - 1 ); }
fn scTileIndex( p: vec2i, origin: vec2i, width: u32 ) -> u32 {
	let local = vec2u( scSourceClamp( p ) - origin );
	return local.y * width + local.x;
}
fn scHistoryAt( uv: vec2f, size: vec2f ) -> vec4f {
	// five tap Catmull-Rom: detail survives repeated history warps
	let position = uv * size;
	let center = floor( position - 0.5 ) + 0.5;
	let fr = position - center;
	let w0 = fr * ( fr * ( -0.5 * fr + 1.0 ) - 0.5 );
	let w1 = fr * fr * ( 1.5 * fr - 2.5 ) + 1.0;
	let w2 = fr * ( fr * ( -1.5 * fr + 2.0 ) + 0.5 );
	let w3 = fr * fr * ( 0.5 * fr - 0.5 );
	let w12 = w1 + w2;
	let uv0 = ( center - 1.0 ) / size;
	let uv3 = ( center + 2.0 ) / size;
	let uv12 = ( center + w2 / w12 ) / size;
	let weights = vec4f( w12.x * w0.y, w0.x * w12.y, w12.x * w12.y, w3.x * w12.y );
	let bottomWeight = w12.x * w3.y;
	let value = textureSampleLevel( scPreviousColor, smpLinearClamp, vec2f( uv12.x, uv0.y ), 0.0 ) * weights.x
		+ textureSampleLevel( scPreviousColor, smpLinearClamp, vec2f( uv0.x, uv12.y ), 0.0 ) * weights.y
		+ textureSampleLevel( scPreviousColor, smpLinearClamp, uv12, 0.0 ) * weights.z
		+ textureSampleLevel( scPreviousColor, smpLinearClamp, vec2f( uv3.x, uv12.y ), 0.0 ) * weights.w
		+ textureSampleLevel( scPreviousColor, smpLinearClamp, vec2f( uv12.x, uv3.y ), 0.0 ) * bottomWeight;
	return value / ( dot( weights, vec4f( 1.0 ) ) + bottomWeight );
}
fn scFreshHistoryWeight( color: vec4f, depth: f32 ) -> f32 {
	let retain = select( mix( 0.25, 0.65, smoothstep( 8.0, 30.0, depth ) ), 0.25, color.a < 0.0001 );
	return min( scf.temporal.x, retain ) * ( 1.0 - scf.temporal.y );
}
fn scResolve( pixel: vec2u, color: vec4f, depth: f32, carriedDepth: f32, cost: f32, weight: f32 ) {
	textureStore( scOutputColor, pixel, vec4f( max( color.rgb, vec3f( 0.0 ) ), clamp( color.a, 0.0, 1.0 ) ) );
	textureStore( scOutputMeta, pixel, vec4f( depth, carriedDepth, cost, weight ) );
}
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) id: vec3u, @builtin( local_invocation_index ) thread: u32, @builtin( workgroup_id ) group: vec3u ) {
	let size = textureDimensions( scOutputColor );
	let tileWidth = u32( ceil( 8.0 / scf.sampling.z ) ) + 3u;
	let tileOrigin = vec2i( floor( ( vec2f( group.xy * 8u ) - scf.sampling.xy ) / scf.sampling.z ) ) - 1;
	for ( var index = thread; index < tileWidth * tileWidth; index += 64u ) {
		let p = scSourceClamp( tileOrigin + vec2i( i32( index % tileWidth ), i32( index / tileWidth ) ) );
		scTileColor[ index ] = textureLoad( scCurrentColor, p, 0 );
		scTileMeta[ index ] = textureLoad( scCurrentMeta, p, 0 );
	}
	workgroupBarrier();
	if ( any( id.xy >= size ) ) { return; }
	let uv = ( vec2f( id.xy ) + 0.5 ) / vec2f( size );
	let lattice = u32( scf.sampling.z );
	let fresh = all( id.xy % lattice == vec2u( scf.sampling.xy ) );
	let source = ( vec2f( id.xy ) - scf.sampling.xy ) / scf.sampling.z;
	let center = scSourceClamp( vec2i( round( source ) ) );
	let metadata = scTileMeta[ scTileIndex( center, tileOrigin, tileWidth ) ];
	let central = scTileColor[ scTileIndex( center, tileOrigin, tileWidth ) ];
	let currentDepth = max( metadata.x, 0.001 );
	let stored = textureLoad( scPreviousMeta, vec2i( id.xy ), 0 );
	let historyValid = scf.sampling.w > 0.5 && scf.temporal.x > 0.0;

	// a still view: untouched slots keep their colour and depth exactly
	if ( scf.temporal.z > 0.5 && historyValid && stored.y >= 0.001 ) {
		let history = textureLoad( scPreviousColor, vec2i( id.xy ), 0 );
		if ( fresh ) {
			let weight = scFreshHistoryWeight( central, currentDepth );
			scResolve( id.xy, mix( central, history, weight ), currentDepth, currentDepth, metadata.z, weight );
		} else {
			scResolve( id.xy, history, stored.x, stored.y, stored.z, 1.0 );
		}
		return;
	}

	var color = vec4f( 0.0 ); var weightSum = 0.0;
	let base = vec2i( floor( source ) ); let fraction = fract( source );
	for ( var y = 0; y < 2; y++ ) {
		for ( var x = 0; x < 2; x++ ) {
			let pos = scSourceClamp( base + vec2i( x, y ) );
			let index = scTileIndex( pos, tileOrigin, tileWidth );
			let tap = scTileColor[ index ]; let depth = scTileMeta[ index ].x;
			let bilinear = select( 1.0 - fraction.x, fraction.x, x == 1 ) * select( 1.0 - fraction.y, fraction.y, y == 1 );
			let weight = bilinear * exp( -abs( depth - metadata.x ) / max( 0.1, metadata.x * 0.1 ) - abs( tap.a - central.a ) * 4.0 );
			color += tap * weight; weightSum += weight;
		}
	}
	color = select( central, color / max( weightSum, 0.00001 ), weightSum > 0.00001 );
	if ( fresh ) { color = central; }
	if ( ! historyValid ) {
		scResolve( id.xy, color, currentDepth, currentDepth, metadata.z, 0.0 );
		return;
	}

	var low = color; var high = color;
	var reprojectionDepth = select( SC_FAR * 0.001, stored.y, stored.y >= 0.001 );
	for ( var y = -1; y <= 1; y++ ) {
		for ( var x = -1; x <= 1; x++ ) {
			let tap = scTileColor[ scTileIndex( center + vec2i( x, y ), tileOrigin, tileWidth ) ];
			low = min( low, tap ); high = max( high, tap );
			let neighbor = clamp( vec2i( id.xy ) + vec2i( x, y ), vec2i( 0 ), vec2i( size ) - 1 );
			let depth = textureLoad( scPreviousMeta, neighbor, 0 ).y;
			if ( depth >= 0.001 ) { reprojectionDepth = min( reprojectionDepth, depth ); }
		}
	}
	if ( stored.y < 0.001 ) { reprojectionDepth = min( reprojectionDepth, currentDepth ); }
	var world = scf.position.xyz + scRay( uv ) * ( reprojectionDepth * 1000.0 );
	world -= vec3f( scf.windDelta.x, 0.0, scf.windDelta.y );
	let previous = scProjectPrevious( world );
	let previousPixel = clamp( vec2i( previous.xy * vec2f( size ) ), vec2i( 0 ), vec2i( size ) - 1 );
	let oldMeta = textureLoad( scPreviousMeta, previousPixel, 0 );
	let valid = previous.z > 0.0 && all( previous.xy >= vec2f( 0.0 ) ) && all( previous.xy <= vec2f( 1.0 ) ) && oldMeta.y >= 0.001;
	var carriedDepth = currentDepth; var historyFraction = 0.0;
	if ( valid ) {
		let history = clamp( scHistoryAt( previous.xy, vec2f( size ) ), low, high );
		let motionPixels = length( ( previous.xy - uv ) * vec2f( size ) );
		historyFraction = select( 1.0, scFreshHistoryWeight( central, currentDepth ), fresh );
		color = mix( color, history, historyFraction );
		let expectedDepth = length( world - scf.previousPosition.xyz ) * 0.001;
		if ( ! fresh && ( motionPixels <= 0.5 || abs( oldMeta.y - expectedDepth ) < max( 0.001, expectedDepth * 0.15 ) ) ) {
			carriedDepth = oldMeta.y;
		}
	}
	scResolve( id.xy, color, currentDepth, carriedDepth, metadata.z, historyFraction );
}`}),this.panoKernel=t(`Clouds Panorama`,[this.marchModule],{scPano:{storageTexture:this.panorama}},`
${e} {
	let size = textureDimensions( scPano );
	let texel = id.xy * u32( scf.pano.z ) + vec2u( scf.pano.xy );
	if ( any( texel >= size ) ) { return; }
	let uv = ( vec2f( texel ) + 0.5 ) / vec2f( size );
	let elev = uv.y * uv.y * ${G(94*Ye)} - ${G(4*Ye)};
	let az = uv.x * ${G(2*Math.PI)};
	let dir = vec3f( cos( elev ) * cos( az ), sin( elev ), cos( elev ) * sin( az ) );
	let cone = ${G(2*Math.PI/Qe)};
	let m = scMarch( scf.position.xyz, dir, 0.5, cone, cone, 128u, true );
	textureStore( scPano, texel, vec4f( m.color, 1.0 - m.alpha ) );
}`),this.shadowKernel=t(`Clouds Shadow`,[this.marchModule],{scShadow:{storageTexture:this.shadowMap}},`
${e} {
	let size = textureDimensions( scShadow );
	// a quarter of the rows per frame (w = phase), or all of them (w < 0)
	let full = scf.shadow.w < 0.0;
	let texel = select( vec2u( id.x, id.y * 4u + u32( max( scf.shadow.w, 0.0 ) ) ), id.xy, full );
	if ( any( texel >= size ) ) { return; }
	let xz = scf.shadow.xy + ( ( vec2f( texel ) + 0.5 ) / vec2f( size ) - 0.5 ) * scf.shadow.z;
	let L = frame.sunDir;
	let ly = max( L.y, 0.08 );
	let t0 = scs.shell.x / ly;
	let t1 = ( scs.shell.x + scs.shell.y ) / ly;
	let n = 16;
	let dt = ( t1 - t0 ) / f32( n );
	var tau = 0.0;
	for ( var i = 0; i < n; i++ ) {
		let t = t0 + ( f32( i ) + 0.5 ) * dt;
		let p = vec3f( xz.x, 0.0, xz.y ) + vec3f( L.x, ly, L.z ) * t;
		tau += scLightDensity( p, scs.shell.w, vec2f( 2.0, 2.0 ), false ) * scs.shell.z * dt;
		if ( tau > 12.0 ) { break; }
	}
	// multiple scattering lets some light through even thick cloud (as the view's octaves do)
	let T = exp( -tau ) * 0.8 + exp( -tau * 0.25 ) * 0.2;
	textureStore( scShadow, texel, vec4f( T, 0.0, 0.0, 1.0 ) );
}`)}_drawingBufferSize(){if(this.outputSize)return this.outputSize;let e=v.fields.outputResolution.value;if(e&&e.x>0)return e;let t=y.canvas;return{x:t?t.width:1280,y:t?t.height:720}}_allocate(e,t){let n=Ze,r=this.resolutionScale;this.sourceWidth=Math.max(1,Math.ceil(e*r/n.historyDivisor/n.lattice)),this.sourceHeight=Math.max(1,Math.ceil(t*r/n.historyDivisor/n.lattice)),this.historyWidth=this.sourceWidth*n.lattice,this.historyHeight=this.sourceHeight*n.lattice,this.source.resize(this.sourceWidth,this.sourceHeight),this.sourceMeta.resize(this.sourceWidth,this.sourceHeight);for(let e of[...this.colors,...this.metas])e.resize(this.historyWidth,this.historyHeight);this.historyValid=!1}update(e,t){let n=Ze,r=Xe,i=this.F,a=this.S;e=Math.min(.1,Math.max(0,e));let o=this._drawingBufferSize();(o.x!==this._w||o.y!==this._h||this.resolutionScale!==this._scale)&&(this._w=o.x,this._h=o.y,this._scale=this.resolutionScale,this._allocate(o.x,o.y));let s=this.coverage.value;s!==this._lastCoverage&&(a.shell.value[3]=s,this._lastCoverage=s,this.historyValid=!1,this.panoWarm=!0);let c=_.windDir.value,l=Math.hypot(c.x,c.y)||1,u=c.x/l,d=c.y/l;if(a.wind.value[0]=u,a.wind.value[1]=d,this.weatherDirty){let e=this.weatherMap.width;this.weatherKernel.dispatch([e/8,e/8,1]),this.boundsKernel.dispatch([8,8,1]),this.weatherDirty=!1}t.updateMatrixWorld();let f=t.matrixWorld.elements,p=t.position,m=Math.tan(g.degToRad(t.fov*.5))/(t.zoom||1),h=t.aspect,v=[f[0],f[1],f[2]],y=[f[4],f[5],f[6]],b=[-f[8],-f[9],-f[10]],x=e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},S=x(v),C=x(y),w=x(b),T={position:[p.x,p.y,p.z,m],right:[...S,h],up:[...C,0],forward:[...w,0]},E=this._prevCam;(!E||Math.hypot(p.x-E.position[0],p.y-E.position[1],p.z-E.position[2])>1e3||w[0]*E.forward[0]+w[1]*E.forward[1]+w[2]*E.forward[2]<.7||Math.abs(m-E.position[3])>.01)&&(this.historyValid=!1);let ee=_.sunDir.value;ee.dot(this._prevLight)<.999&&(this.historyValid=!1,this.panoWarm=!0),this._prevLight.copy(ee);let D=this.historyValid&&E?E:T;i.position.value=T.position,i.right.value=T.right,i.up.value=T.up,i.forward.value=T.forward,i.previousPosition.value=D.position,i.previousRight.value=D.right,i.previousUp.value=D.up,i.previousForward.value=D.forward,this._prevCam=T;let O=n.lattice,te=this.frameIndex%(O*O),k=0,A=0;for(let e=0;1<<e<O;e++){let t=te>>e*2&3;k|=(t>>1^t&1)<<Math.log2(O)-e-1,A|=(t&1)<<Math.log2(O)-e-1}i.viewport.value=[o.x*this.resolutionScale,o.y*this.resolutionScale,this.historyWidth,this.historyHeight],i.sampling.value=[k,A,O,+!!this.historyValid],this._elapsed+=e;let ne=r.wind.speed,j=u*ne*e,re=d*ne*e;this._windX+=j,this._windZ+=re,this._evolution+=r.wind.evolutionSpeed*e,i.clock.value=[this.frameIndex%4096,this._elapsed,e,0],i.wind.value=[this._windX,this._windZ,this._evolution,0],i.windDelta.value=[j,re,0,0],i.march.value=[n.stepMeters,n.maxSteps,n.lightTaps,n.fullLightingAlpha],i.temporal.value=[n.historyWeight,Math.min(1,r.wind.evolutionSpeed*e/100),0,0],i.display.value=[0,n.lightReuseSteps,0,0];let ie=ee.x,ae=ee.y,oe=ee.z,se=oe,M=0,N=-ie;Math.abs(ae)>.99&&(se=0,M=-oe,N=ae);let P=1/Math.hypot(se,M,N);se*=P,M*=P,N*=P;let F=ae*N-oe*M,I=oe*se-ie*N,ce=ie*M-ae*se,L=i.lightOffsets.value,le=i.lightLods.value;L[0]=0,L[1]=0,L[2]=0,L[3]=25;let ue=r.shape;for(let e=1;e<8;e++){let t=1.7**e,r=25*((t-1)/.7+t*.5),i=e*2.399963,a=Math.sqrt((e+.5)/n.lightTaps),o=Math.cos(i)*a*.05*r,s=Math.sin(i)*a*.05*r,c=e*4;L[c]=ie*r+se*o+F*s,L[c+1]=ae*r+M*o+I*s,L[c+2]=oe*r+N*o+ce*s,L[c+3]=25*t;let l=r*.1;le[c]=Math.max(0,Math.log2(l*64/ue.baseScale)),le[c+1]=Math.max(0,Math.log2(l*64/(ue.baseScale*ue.erosionScaleBaseMultiplier)))}let de=this.frameIndex%4;if(de===0||!this._shadowInit){let e=this.shadowSize.value/tt*4;this.shadowCenter.value.set(Math.round(p.x/e)*e,Math.round(p.z/e)*e)}i.shadow.value=[this.shadowCenter.value.x,this.shadowCenter.value.y,this.shadowSize.value,de];let fe=_.cameraUnderwater&&_.cameraUnderwater.value>.5;if(this._shadowInit?this.shadowKernel.dispatch([tt/8,tt/32,1]):(i.shadow.value=[this.shadowCenter.value.x,this.shadowCenter.value.y,this.shadowSize.value,-1],this.shadowKernel.dispatch([tt/8,tt/8,1]),this._shadowInit=!0),this.panoWarm)i.pano.value=[0,0,1,0],this.panoKernel.dispatch([Qe/8,$e/8,1]),this.panoWarm=!1;else{let e=this.frameIndex%16;i.pano.value=[e%et,Math.floor(e/et),et,0],this.panoKernel.dispatch([Math.ceil(Qe/et/8),Math.ceil($e/et/8),1])}if(fe)this.viewValid.value=0,this.historyValid=!1;else{this.traceKernel.dispatch([Math.ceil(this.sourceWidth/8),Math.ceil(this.sourceHeight/8),1]),this.temporalKernel.dispatch([Math.ceil(this.historyWidth/8),Math.ceil(this.historyHeight/8),1]),this.viewTex=this.colors[this._pp],this._pp=1-this._pp;let e=this.viewCam;e.right.value.set(S[0],S[1],S[2]),e.up.value.set(C[0],C[1],C[2]),e.fwd.value.set(w[0],w[1],w[2]),e.tan.value.set(m*h,m),this.viewValid.value=1,this.historyValid=!0}this.frameIndex++}resetHistory(){this.historyValid=!1}invalidate(){this.panoWarm=!0,this.resetHistory()}},st=class{constructor(e,t=e.label){let n=e.width;if(e.height!==n||n&n-1||n<32||n>512)throw Error(`ComputeMips: square power-of-two 32..512 only`);this.res=n,this.layers=e.dimension===`3d`?1:e.depth;let r=e.mipLevelCount,i=Math.min(5,r-1),a=t=>({storageTexture:e,access:`write`,view:{dimension:`2d-array`,baseMipLevel:t,mipLevelCount:1}}),o=t=>({texture:e,view:{dimension:`2d-array`,baseMipLevel:t,mipLevelCount:1}}),s=(e,t,n,r)=>`
	if ( lx < ${n}u && ly < ${n}u ) {
		let i = ly * ${4*n}u + lx * 2u;
		let v = ( ${e}[ i ] + ${e}[ i + 1u ] + ${e}[ i + ${2*n}u ] + ${e}[ i + ${2*n+1}u ] ) * 0.25;
		textureStore( out${r}, vec2u( gx * ${n}u + lx, gy * ${n}u + ly ), layer, v );
		${t?`${t}[ ly * ${n}u + lx ] = v;`:``}
	}
	workgroupBarrier();`,c={src0:o(0)},l=``;for(let e=1;e<=i;e++)c[`out`+e]=a(e);for(let e=2,t=8;e<=i;e++,t>>=1)l+=s(`s`+(e-1),e<i?`s`+e:null,t,e);this.kernelA=new A({label:t+` mips A`,bindings:c,workgroupSize:[16,16,1],code:`
var<workgroup> s1: array<vec4f, 256>;
var<workgroup> s2: array<vec4f, 64>;
var<workgroup> s3: array<vec4f, 16>;
var<workgroup> s4: array<vec4f, 4>;
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let lx = lid.x; let ly = lid.y;
	let gx = wid.x; let gy = wid.y; let layer = wid.z;
	let x1 = gx * 16u + lx; let y1 = gy * 16u + ly;
	let p = vec2u( x1, y1 ) * 2u;
	let v1 = ( textureLoad( src0, p, layer, 0 ) + textureLoad( src0, p + vec2u( 1u, 0u ), layer, 0 ) + textureLoad( src0, p + vec2u( 0u, 1u ), layer, 0 ) + textureLoad( src0, p + vec2u( 1u, 1u ), layer, 0 ) ) * 0.25;
	textureStore( out1, vec2u( x1, y1 ), layer, v1 );
	s1[ ly * 16u + lx ] = v1;
	workgroupBarrier();
${l}
}`}),this.kernelB=null;let u=n>>5;if(r>6&&u>1){let e={src5:o(5)},n=``,i=``,c=`s5`;for(let t=6,o=u>>1;t<r&&o>=1;t++,o>>=1){e[`out`+t]=a(t);let l=o>1&&t<r-1?`s`+t:null;l&&(i+=`var<workgroup> ${l}: array<vec4f, ${o*o}>;\n`),n+=s(c,l,o,t),c=l}this.kernelB=new A({label:t+` mips B`,bindings:e,workgroupSize:[u,u,1],code:`
var<workgroup> s5: array<vec4f, ${u*u}>;
${i}
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let lx = lid.x; let ly = lid.y; let layer = wid.z;
	let gx = 0u; let gy = 0u;
	s5[ ly * ${u}u + lx ] = textureLoad( src5, vec2u( lx, ly ), layer, 0 );
	workgroupBarrier();
${n}
}`})}}dispatch(e=null){let t=e?{pass:e}:void 0;this.kernelA.dispatch([this.res/32,this.res/32,this.layers],t),this.kernelB&&this.kernelB.dispatch([1,1,this.layers],t)}},ct=6,lt=32,ut=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},dt=`
fn envCubeDir( face: u32, x: u32, y: u32, size: u32 ) -> vec3f {
	let u = ( f32( x ) + 0.5 ) / f32( size ) * 2.0 - 1.0;
	let v = ( f32( y ) + 0.5 ) / f32( size ) * 2.0 - 1.0;
	var d: vec3f;
	switch ( face ) {
		case 0u: { d = vec3f( 1.0, -v, -u ); }
		case 1u: { d = vec3f( -1.0, -v, u ); }
		case 2u: { d = vec3f( u, 1.0, v ); }
		case 3u: { d = vec3f( u, -1.0, -v ); }
		case 4u: { d = vec3f( u, -v, 1.0 ); }
		default: { d = vec3f( -u, -v, -1.0 ); }
	}
	return normalize( d );
}
`,ft=class{constructor(t,n,r,i=128){this.renderer=t,this.scene=n,this.sky=r,this.size=i,n&&(n.environmentIntensity=1),this.source=new e({label:`envSource`,width:i,height:i,dimension:`cube`,format:`rgba16float`,mips:!0,usage:[`sample`,`storage`,`render`]});let a=t=>new e({label:t,width:i,height:i,dimension:`cube`,format:`rgba16float`,mips:ct,usage:[`sample`,`storage`]});this.targets=[a(`envSpecularA`),a(`envSpecularB`)],this.front=0,this.sh=[new b({label:`envSH_A`,count:9,type:`vec4f`,data:pt()}),new b({label:`envSH_B`,count:9,type:`vec4f`})],this.lastSun=new x(0,-2,0),this.timer=0,this.interval=3,this.step=-1,this.primed=!1,this._build(),this.steps=this._buildSteps()}_build(){let e=this.sky,r=this.size;this.faceParams=[],this.faceKernels=[];for(let n=0;n<6;n++)this.faceKernels.push(new A({label:`Env Face `+n,modules:[t,e.module],bindings:{outCube:{storageTexture:this.source,viewDimension:`2d-array`}},workgroupSize:[8,8,1],code:`${dt}
@compute @workgroup_size( WG_X, WG_Y, WG_Z ) fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	if ( gid.x >= ${r}u || gid.y >= ${r}u ) { return; }
	let dir = envCubeDir( ${n}u, gid.x, gid.y, ${r}u );
	// no sun or moon disk: the key light is lit directly
	textureStore( outCube, gid.xy, ${n}, vec4f( skyRadianceWithClouds( dir, false ), 1.0 ) );
}`}));this.filterKernels=[[],[]];for(let e=0;e<2;e++)for(let n=0;n<ct;n++){let i=n/5,a=r>>n;this.filterKernels[e].push(new A({label:`Env GGX `+n,modules:[t],bindings:{srcCube:{texture:this.source,viewDimension:`cube`},outCube:{storageTexture:this.targets[e],view:{dimension:`2d-array`,baseMipLevel:n,mipLevelCount:1}}},workgroupSize:[8,8,1],code:`${dt}
fn hammersley( i: u32, n: u32 ) -> vec2f {
	var b = i;
	b = ( b << 16u ) | ( b >> 16u );
	b = ( ( b & 0x55555555u ) << 1u ) | ( ( b & 0xAAAAAAAAu ) >> 1u );
	b = ( ( b & 0x33333333u ) << 2u ) | ( ( b & 0xCCCCCCCCu ) >> 2u );
	b = ( ( b & 0x0F0F0F0Fu ) << 4u ) | ( ( b & 0xF0F0F0F0u ) >> 4u );
	b = ( ( b & 0x00FF00FFu ) << 8u ) | ( ( b & 0xFF00FF00u ) >> 8u );
	return vec2f( f32( i ) / f32( n ), f32( b ) * 2.3283064365386963e-10 );
}
@compute @workgroup_size( WG_X, WG_Y, WG_Z ) fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	if ( gid.x >= ${a}u || gid.y >= ${a}u ) { return; }
	let N = envCubeDir( gid.z, gid.x, gid.y, ${a}u );
${n===0?`
	textureStore( outCube, gid.xy, gid.z, vec4f( textureSampleLevel( srcCube, smpLinearClamp, N, 0.0 ).rgb, 1.0 ) );
}`:`
	// filtered importance sampling (Karis 2013 / GPU Gems 3 ch. 20), N = V = R
	let alpha = ${ut(i*i)};
	let a2 = alpha * alpha;
	let tb = basis( N );
	const COUNT = 96u;
	let saTexel = ${ut(4*Math.PI/(6*r*r))};
	var sum = vec3f( 0.0 );
	var wsum = 0.0;
	for ( var i = 0u; i < COUNT; i++ ) {
		let xi = hammersley( i, COUNT );
		let phi = TWO_PI * xi.x;
		let cosT = sqrt( ( 1.0 - xi.y ) / ( 1.0 + ( a2 - 1.0 ) * xi.y ) );
		let sinT = sqrt( 1.0 - cosT * cosT );
		let H = tb * vec3f( sinT * cos( phi ), sinT * sin( phi ), cosT );
		let L = 2.0 * dot( N, H ) * H - N;
		let NdotL = dot( N, L );
		if ( NdotL > 0.0 ) {
			let NdotH = cosT;
			let d = NdotH * NdotH * ( a2 - 1.0 ) + 1.0;
			let D = a2 / ( PI * d * d );
			let pdf = D * 0.25; // D * NdotH / ( 4 VdotH ), N = V
			let saSample = 1.0 / ( f32( COUNT ) * pdf + 1e-4 );
			let lod = clamp( 0.5 * log2( saSample / saTexel ) + 1.0, 0.0, ${ut(Math.log2(r))} );
			sum += textureSampleLevel( srcCube, smpLinearClamp, L, lod ).rgb * NdotL;
			wsum += NdotL;
		}
	}
	textureStore( outCube, gid.xy, gid.z, vec4f( sum / max( wsum, 1e-4 ), 1.0 ) );
}`}`}))}let i=Math.max(0,Math.log2(r/lt));this.shKernels=[0,1].map(e=>new A({label:`Env SH`,modules:[t],bindings:{srcCube:{texture:this.source,viewDimension:`2d-array`},shOut:{storage:this.sh[e],access:`read_write`}},workgroupSize:[128,1,1],code:`${dt}
var<workgroup> acc: array<array<vec3f, 9>, 128>;
@compute @workgroup_size( 128 ) fn main( @builtin( local_invocation_index ) li: u32 ) {
	var c: array<vec3f, 9>;
	for ( var k = 0; k < 9; k++ ) { c[ k ] = vec3f( 0.0 ); }
	let total = 6144u;
	for ( var idx = li; idx < total; idx += 128u ) {
		let face = idx / 1024u;
		let r = idx % 1024u;
		let x = r % ${lt}u; let y = r / ${lt}u;
		let d = envCubeDir( face, x, y, ${lt}u );
		// solid angle of the texel
		let u = ( f32( x ) + 0.5 ) / ${ut(lt)} * 2.0 - 1.0;
		let v = ( f32( y ) + 0.5 ) / ${ut(lt)} * 2.0 - 1.0;
		let tmp = 1.0 + u * u + v * v;
		let w = 4.0 / ( sqrt( tmp ) * tmp ) * ${ut(1/1024)};
		let L = textureLoad( srcCube, vec2u( x, y ), face, ${i} ).rgb * w;
		c[ 0 ] += L * 0.282095;
		c[ 1 ] += L * 0.488603 * d.y;
		c[ 2 ] += L * 0.488603 * d.z;
		c[ 3 ] += L * 0.488603 * d.x;
		c[ 4 ] += L * 1.092548 * d.x * d.y;
		c[ 5 ] += L * 1.092548 * d.y * d.z;
		c[ 6 ] += L * 0.315392 * ( 3.0 * d.z * d.z - 1.0 );
		c[ 7 ] += L * 1.092548 * d.x * d.z;
		c[ 8 ] += L * 0.546274 * ( d.x * d.x - d.y * d.y );
	}
	acc[ li ] = c;
	workgroupBarrier();
	for ( var s = 64u; s > 0u; s >>= 1u ) {
		if ( li < s ) { for ( var k = 0; k < 9; k++ ) { acc[ li ][ k ] += acc[ li + s ][ k ]; } }
		workgroupBarrier();
	}
	if ( li == 0u ) {
		// cosine lobe convolution (A0 = PI, A1 = 2 PI / 3, A2 = PI / 4), stored as irradiance / PI
		let A = array<f32, 9>( 1.0, 0.6666667, 0.6666667, 0.6666667, 0.25, 0.25, 0.25, 0.25, 0.25 );
		for ( var k = 0; k < 9; k++ ) { shOut[ k ] = vec4f( acc[ 0 ][ k ] * A[ k ], 0.0 ); }
	}
}`})),this.envUniforms=new n(`EnvParams`,{levels:[`f32`,5]},{label:`env`}),p.set(`envSpecular`,new j({name:`hook-envSpecular`,deps:[t],uniforms:this.envUniforms,uniformName:`envParams`,bindings:{envSpecularCube:{texture:()=>this.targets[this.front],viewDimension:`cube`}},code:`
fn hookEnvSpecular( R: vec3f, roughness: f32 ) -> vec3f {
	return textureSampleLevel( envSpecularCube, smpLinearClamp, R, roughness * envParams.levels ).rgb * frame.envIntensity;
}
`})),p.set(`envDiffuse`,new j({name:`hook-envDiffuse`,deps:[t],bindings:{envSH:{storage:()=>this.sh[this.front],access:`read`,type:`vec4f`}},code:`
fn hookEnvDiffuse( N: vec3f ) -> vec3f {
	let d = N;
	var e = envSH[ 0 ].rgb * 0.282095
		+ envSH[ 1 ].rgb * 0.488603 * d.y + envSH[ 2 ].rgb * 0.488603 * d.z + envSH[ 3 ].rgb * 0.488603 * d.x
		+ envSH[ 4 ].rgb * 1.092548 * d.x * d.y + envSH[ 5 ].rgb * 1.092548 * d.y * d.z
		+ envSH[ 6 ].rgb * 0.315392 * ( 3.0 * d.z * d.z - 1.0 ) + envSH[ 7 ].rgb * 1.092548 * d.x * d.z
		+ envSH[ 8 ].rgb * 0.546274 * ( d.x * d.x - d.y * d.y );
	return max( e, vec3f( 0.0 ) ) * frame.envIntensity;
}
`}))}_buildSteps(){let e=[],t=this.size;for(let n=0;n<6;n++)e.push(()=>this.faceKernels[n].dispatch([t/8,t/8,1]));let n=this._mips||=new st(this.source,`envSource`);e.push(()=>n.dispatch());for(let n=0;n<ct;n++){let r=Math.max(1,Math.ceil((t>>n)/8));e.push(()=>this.filterKernels[1-this.front][n].dispatch([r,r,6]))}return e.push(()=>this.shKernels[1-this.front].dispatch(1)),e.push(()=>{this.front=1-this.front}),e}update(e,t=!1){this.timer-=e;let n=this.sky.atmosphere.sunDir.value;if(t||!this.primed){this.primed=!0,this.timer=this.interval,this.lastSun.copy(n);for(let e of this.steps)e();this.step=-1;return}if(this.step<0){if(!(n.angleTo(this.lastSun)>.004)&&this.timer>0)return;this.timer=this.interval,this.lastSun.copy(n),this.step=0}this.steps[this.step++](),this.step===this.steps.length&&(this.step=-1)}get texture(){return this.targets[this.front]}};function pt(){let e=new Float32Array(36),t=[.3,.4,.6];for(let n=0;n<3;n++)e[n]=t[n]/.282095;return e}function mt(e){let t=e>>>0;return function(){t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}var ht=class{constructor(e=1){let t=mt(e),n=new Uint8Array(256);for(let e=0;e<256;e++)n[e]=e;for(let e=255;e>0;e--){let r=Math.floor(t()*(e+1)),i=n[e];n[e]=n[r],n[r]=i}this.perm=new Uint8Array(512);for(let e=0;e<512;e++)this.perm[e]=n[e&255];this.grad=new Float32Array(512);for(let e=0;e<256;e++){let n=t()*Math.PI*2;this.grad[e*2]=Math.cos(n),this.grad[e*2+1]=Math.sin(n)}}noise(e,t){let n=Math.floor(e),r=Math.floor(t),i=e-n,a=t-r,o=n&255,s=r&255,c=this.perm,l=this.grad,u=c[o+c[s]],d=c[o+1+c[s]],f=c[o+c[s+1]],p=c[o+1+c[s+1]],m=l[u*2]*i+l[u*2+1]*a,h=l[d*2]*(i-1)+l[d*2+1]*a,g=l[f*2]*i+l[f*2+1]*(a-1),_=l[p*2]*(i-1)+l[p*2+1]*(a-1),v=i*i*i*(i*(i*6-15)+10),y=a*a*a*(a*(a*6-15)+10),b=m+(h-m)*v;return(b+(g+(_-g)*v-b)*y)*1.414}fbm(e,t,n=5,r=2,i=.5){let a=0,o=1,s=1,c=0;for(let l=0;l<n;l++)a+=this.noise(e*s+l*17.13,t*s-l*9.71)*o,c+=o,o*=i,s*=r;return a/c}ridged(e,t,n=5){let r=0,i=.5,a=1,o=1;for(let s=0;s<n;s++){let n=1-Math.abs(this.noise(e*a+s*31.7,t*a+s*11.3));n*=n,r+=n*i*o,o=n,i*=.5,a*=2.03}return r}},gt=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},_t=(e,t,n)=>Math.min(n,Math.max(t,e)),vt=(e,t,n)=>e+(t-e)*n,yt=6,bt=new n(`WhaleMarks`,{marks:[`vec4f[${yt}]`,Array(yt).fill(0).map(()=>new m(0,0,1,0))]},{label:`whaleMarks`}),xt={get array(){return bt.fields.marks.value}},St=new j({name:`whaleWater`,uniforms:bt,uniformName:`whaleMarks`,code:`
fn whaleWater( xz: vec2f ) -> vec2f {
	var foam = 0.0; var slick = 0.0;
	for ( var i = 0; i < ${yt}; i++ ) {
		let e = whaleMarks.marks[ i ];
		let d = length( xz - e.xy ) / e.z;
		// (outside a mark, or an unused one, core or the amounts are 0)
		if ( d >= 1.0 || e.w == 0.0 ) { continue; }
		let core = 1.0 - smoothstep( 0.2, 1.0, d );
		// churned water breaks up into lumps and streaks with dark water between them, denser
		// toward the middle
		let q = xz * 0.8; let q2 = xz * 2.9;
		let n1 = sin( q.x + sin( q.y * 1.3 ) * 1.7 ) * sin( q.y * 1.1 + sin( q.x * 1.7 ) * 1.4 );
		let n2 = sin( q2.x * 1.1 + sin( q2.y ) * 1.3 ) * sin( q2.y * 0.9 + sin( q2.x * 1.2 ) );
		let lumps = smoothstep( -0.25, 0.55, n1 * 0.7 + n2 * 0.45 + ( 1.0 - d ) * 0.5 );
		foam = max( foam, core * max( e.w, 0.0 ) * lumps * 0.85 );
		slick = max( slick, core * max( - e.w, 0.0 ) );
	}
	return vec2f( foam, slick );
}
`}),Ct=new x,q=new x,wt=class{constructor(){this.events=[],this.foamTimer=0,this.slickDone=!1,this.breaches=0,this.splashes=0}update(e,t,n){let r=e.brain,i=r.water-r.position.y;if(r.state===`surface`&&i<1.6&&(this.foamTimer-=t,this.foamTimer<=0&&(this.foamTimer=1.2,e.toWorld(Ct.set(0,e.rest[8].y,e.zHead-5),q),this.push({x:q.x,z:q.z,r:5.5,age:0,life:16,kind:`foam`,peak:.9})),n&&Math.random()<t*30)){let t=Math.random()<.5?-1:1;e.toWorld(Ct.set(t*1.6,e.rest[8].y,e.zHead-2-Math.random()*8),q),q.y=r.water+.05,n.emit(q,Ct.set((Math.random()-.5)*1.5,1.6+Math.random()*1.6,(Math.random()-.5)*1.5),10,.05,0,{spread:1.2,jitter:.4,life:1.4})}r.breaches!==this.breaches&&(this.breaches=r.breaches,e.toWorld(Ct.set(0,e.rest[2].y,e.zHead-2),q),this.push({x:q.x,z:q.z,r:6,age:0,life:14,kind:`foam`,peak:1}),this.burst(e,n,q,5,7,18)),r.splashes!==this.splashes&&(this.splashes=r.splashes,e.toWorld(Ct.set(0,e.rest[8].y,e.zHead-5),q),this.push({x:q.x,z:q.z,r:11,age:0,life:20,kind:`foam`,peak:1}),this.push({x:q.x+3,z:q.z-2,r:7,age:0,life:12,kind:`foam`,peak:.9}),this.burst(e,n,q,9,11,26)),r.flukeUp>.6&&!this.slickDone&&(this.slickDone=!0,e.toWorld(Ct.set(0,e.rest[e.rest.length-1].y,e.manifest.notchZ),q),this.push({x:q.x,z:q.z,r:6,age:0,life:24,kind:`slick`,peak:1}),this.push({x:q.x,z:q.z,r:3.5,age:0,life:7,kind:`foam`,peak:.7})),r.state!==`surface`&&(this.slickDone=!1);let a=xt.array;for(let e=0;e<yt;e++){let n=this.events[e];if(!n){a[e].set(0,0,1,0);continue}n.age+=t;let r=Math.max(0,1-n.age/n.life),i=n.kind===`foam`?1+n.age*.06:1+n.age*.02;a[e].set(n.x,n.z,n.r*i,(n.kind===`foam`?1:-1)*n.peak*r*Math.min(1,n.age*3))}this.events=this.events.filter(e=>e.age<e.life)}burst(e,t,n,r,i,a){if(!t)return;let o=e.brain.water;for(let e=0;e<9;e++){let s=e/9*Math.PI*2+Math.random()*.5,c=new x(n.x+Math.cos(s)*r*(.4+Math.random()*.6),o+.2,n.z+Math.sin(s)*r*(.4+Math.random()*.6)),l=new x(Math.cos(s)*2.5,i*(.6+Math.random()*.5),Math.sin(s)*2.5);t.emit(c,l,a,.3,3,{spread:2.4,jitter:.5,life:2.8,sizeJitter:.8}),t.emit(c,l.clone().multiplyScalar(.9),a*2,.025,0,{spread:3,jitter:.4,life:2.4}),e%3==0&&t.emit(c,l.clone().multiplyScalar(.5),a,.8,1,{spread:2.2,jitter:.6,life:5})}}push(e){this.events.push(e),this.events.length>yt&&this.events.shift()}},J=256,Tt=8,Et=J/2,Dt=[733,157,33.3,7.1],Ot=Math.PI*2,kt=class{constructor(e={}){this.scale=e.scale??1,this.windSpeed=e.windSpeed??8,this.windDirection=e.windDirection??20,this.fetch=e.fetch??200,this.spreadBlend=e.spreadBlend??.9,this.swell=e.swell??.2,this.peakEnhancement=e.peakEnhancement??3.3,this.shortWavesFade=e.shortWavesFade??.01}},At=`
const FFT_N: u32 = ${J}u;
const FFT_HALF: u32 = ${Et}u;
const FFT_G: f32 = ${d};

fn fftBitReverse8( v: u32 ) -> u32 {
	var r = v;
	r = ( ( r & 0x55u ) << 1u ) | ( ( r >> 1u ) & 0x55u );
	r = ( ( r & 0x33u ) << 2u ) | ( ( r >> 2u ) & 0x33u );
	r = ( ( r & 0x0Fu ) << 4u ) | ( ( r >> 4u ) & 0x0Fu );
	return r;
}

// complex multiply of two packed complex numbers (v.xy, v.zw) by scalar complex w
fn fftCmul2( v: vec4f, w: vec2f ) -> vec4f {
	return vec4f( v.x * w.x - v.y * w.y, v.x * w.y + v.y * w.x, v.z * w.x - v.w * w.y, v.z * w.y + v.w * w.x );
}

// PCG hash
fn fftPcg( v: u32 ) -> u32 {
	let state = v * 747796405u + 2891336453u;
	let word = ( ( state >> ( ( state >> 28u ) + 4u ) ) ^ state ) * 277803737u;
	return ( word >> 22u ) ^ word;
}
fn fftToUnit( h: u32 ) -> f32 { return f32( h >> 8u ) * ( 1.0 / 16777216.0 ) + ( 0.5 / 16777216.0 ); }
`,jt=class{constructor(r,i={}){this.renderer=r,this.cascades=i.cascades??4,this.sizes=(i.sizes??Dt).slice(0,this.cascades),this.depth=i.depth??500,this.local=new kt(i.local??{windSpeed:7,windDirection:25,fetch:120,spreadBlend:.85,swell:.05}),this.swell=new kt(i.swell??{scale:.48,windSpeed:6,windDirection:5,fetch:1200,spreadBlend:1,swell:.9,shortWavesFade:.1});let a=this.cascades;this.params=new n(`OceanParams`,{sizes:[`vec4f[4]`,[0,1,2,3].map(e=>new m(this.sizes[e]??1,0,0,0))],cuts:[`vec4f[4]`,[0,1,2,3].map(()=>new m)],sysA:[`vec4f[2]`,[new m,new m]],sysB:[`vec4f[2]`,[new m,new m]],choppiness:[`f32`,i.choppiness??.9],foamBias:[`f32`,.58],foamGain:[`f32`,3],foamDecay:[`f32`,.35],foamAdd:[`f32`,2.5],time:[`f32`,0],depth:[`f32`,this.depth],seed:[`u32`,1337]},{label:`ocean`});let o=this.params.fields;this.choppiness=o.choppiness,this.foamBias=o.foamBias,this.foamGain=o.foamGain,this.foamDecay=o.foamDecay,this.foamAdd=o.foamAdd,this.time=o.time,this.uDepth=o.depth,this.uSeed=o.seed,this.timeScale=1;let s=J*J*a;this.h0=new b({label:`fftH0`,count:s,type:`vec4f`}),this.waveData=new b({label:`fftWave`,count:s,type:`vec4f`}),this.tmp=new b({label:`fftTmp`,count:s*2,type:`vec4f`}),this.foam=new b({label:`fftFoam`,count:s,type:`f32`}),this.mipSrc=new b({label:`fftMipSrc`,count:s*2,type:`vec4f`}),this.mipMid=new b({label:`fftMipMid`,count:64*a*2,type:`vec4f`});let c=t=>new e({label:t,width:J,height:J,depth:a,dimension:`2d-array`,format:`rgba16float`,mips:!0,usage:[`sample`,`storage`,`copyDst`,`copySrc`],sampler:`linearRepeat`});this.displacementTexture=c(`oceanDisplacement`),this.derivativeTexture=c(`oceanDerivatives`),this.module=new j({name:`ocean`,deps:[t],uniforms:this.params,uniformName:`ocean`,bindings:{oceanDisplacement:{texture:this.displacementTexture,viewDimension:`2d-array`},oceanDerivatives:{texture:this.derivativeTexture,viewDimension:`2d-array`}},code:`
const OCEAN_CASCADES: i32 = ${a};
const OCEAN_FFT_SIZE: f32 = ${J}.0;

// Sample all cascades' displacement at world xz (explicit mip level).
fn oceanSampleDisplacement( xz: vec2f, level: f32 ) -> vec3f {
	var sum = vec3f( 0.0 );
	for ( var c = 0; c < OCEAN_CASCADES; c++ ) {
		sum += textureSampleLevel( oceanDisplacement, smpLinearRepeat, xz / ocean.sizes[ c ].x, c, level ).xyz;
	}
	return sum;
}

// ... with a weight per cascade
fn oceanSampleDisplacementWeighted( xz: vec2f, level: f32, w: vec4f ) -> vec3f {
	var sum = vec3f( 0.0 );
	for ( var c = 0; c < OCEAN_CASCADES; c++ ) {
		sum += textureSampleLevel( oceanDisplacement, smpLinearRepeat, xz / ocean.sizes[ c ].x, c, level ).xyz * w[ c ];
	}
	return sum;
}
`}),this._buildKernels(),this.updateSpectrumUniforms(),this.needsSpectrum=!0}get uSizes(){return{array:this.sizes}}setCascadeSizes(e){this.sizes=e.slice(0,this.cascades),this.updateSpectrumUniforms()}updateSpectrumUniforms(){let e=this.cascades,t=this.params.fields;for(let n=0;n<e;n++){let r=n===0?1e-4:Ot/this.sizes[n]*6,i=n===e-1?9999:Ot/this.sizes[n+1]*6;t.cuts.value[n].set(r,i,0,0),t.sizes.value[n].set(this.sizes[n],0,0,0)}t.depth.value=this.depth;let n=[this.local,this.swell];for(let e=0;e<2;e++){let r=n[e],i=Math.max(1,r.fetch)*1e3,a=Math.max(.1,r.windSpeed),o=.076*(d*i/(a*a))**-.22,s=22*(a*i/(d*d))**-.33;t.sysA.value[e].set(r.scale,g.degToRad(r.windDirection),r.spreadBlend,r.swell),t.sysB.value[e].set(o,s,r.peakEnhancement,r.shortWavesFade)}this.params.set(`cuts`,t.cuts.value),this.params.set(`sizes`,t.sizes.value),this.params.set(`sysA`,t.sysA.value),this.params.set(`sysB`,t.sysB.value),this.needsSpectrum=!0}_buildKernels(){this.cascades;let e={ocean:{uniform:this.params}},n=e=>({storage:e,access:`read_write`});this.initSpectrumKernel=new A({label:`Ocean Init Spectrum`,modules:[t],bindings:{...e,h0:n(this.h0),waveData:n(this.waveData)},workgroupSize:[16,16,1],code:At+`
fn dispersion( k: f32 ) -> f32 { return sqrt( k * FFT_G * tanh( min( k * ocean.depth, 20.0 ) ) ); }

fn dispersionDerivative( k: f32 ) -> f32 {
	let kd = min( k * ocean.depth, 20.0 );
	let th = tanh( kd );
	let ch = cosh( kd );
	return FFT_G * ( ocean.depth * k / ( ch * ch ) + th ) / dispersion( k ) * 0.5;
}

fn tmaCorrection( omega: f32 ) -> f32 {
	let omegaH = omega * sqrt( ocean.depth / FFT_G );
	let a = omegaH * omegaH * 0.5;
	let b = 1.0 - pow( 2.0 - omegaH, 2.0 ) * 0.5;
	return select( select( 1.0, b, omegaH < 2.0 ), a, omegaH <= 1.0 );
}

fn jonswap( omega: f32, sysA: vec4f, sysB: vec4f ) -> f32 {
	let alpha = sysB.x; let peakOmega = sysB.y; let gamma = sysB.z;
	let sigma = select( 0.09, 0.07, omega <= peakOmega );
	let d = omega - peakOmega;
	let r = exp( - d * d / ( sigma * sigma * peakOmega * peakOmega * 2.0 ) );
	let inv = 1.0 / omega;
	let po = peakOmega * inv;
	return sysA.x * tmaCorrection( omega ) * alpha * ( FFT_G * FFT_G )
		* pow( inv, 5.0 )
		* exp( pow( po, 4.0 ) * -1.25 )
		* pow( abs( gamma ), r );
}

fn normalisationFactor( s: f32 ) -> f32 {
	let s2 = s * s; let s3 = s2 * s; let s4 = s3 * s;
	let lo = s4 * -0.000564 + s3 * 0.00776 - s2 * 0.044 + s * 0.192 + 0.163;
	let hi = s4 * -4.80e-08 + s3 * 1.07e-05 - s2 * 9.53e-04 + s * 5.90e-02 + 3.93e-01;
	return select( hi, lo, s < 5.0 );
}

fn directionSpectrum( theta: f32, omega: f32, sysA: vec4f, sysB: vec4f ) -> f32 {
	let peakOmega = sysB.y;
	let ratio = omega / peakOmega;
	let spreadPower = select( pow( abs( ratio ), 5.0 ) * 6.97, pow( abs( ratio ), -2.5 ) * 9.77, omega > peakOmega );
	let s = spreadPower + tanh( min( ratio, 20.0 ) ) * 16.0 * sysA.w * sysA.w;
	let dTheta = theta - sysA.y;
	let cos2s = normalisationFactor( s ) * pow( abs( cos( dTheta * 0.5 ) ), s * 2.0 );
	let cosT = cos( dTheta );
	let base = cosT * cosT * ( 2.0 / PI ) * select( 0.0, 1.0, cosT > 0.0 );
	return mix( base, cos2s, sysA.z );
}

fn shortWavesFade( k: f32, sysB: vec4f ) -> f32 { return exp( - sysB.w * sysB.w * k * k ); }

@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let x = i32( gid.x ); let y = i32( gid.y ); let c = i32( gid.z );
	let idx = c * ${J*J} + y * ${J} + x;

	let L = ocean.sizes[ c ].x;
	let dk = TWO_PI / L;
	let kx = f32( x - ${Et} ) * dk;
	let kz = f32( y - ${Et} ) * dk;
	let kLen = length( vec2f( kx, kz ) );

	var outH = vec4f( 0.0 );
	var outW = vec4f( kx, kz, 0.0, 0.0 );

	if ( kLen >= ocean.cuts[ c ].x && kLen <= ocean.cuts[ c ].y ) {
		let omega = dispersion( kLen );
		let dOmega = dispersionDerivative( kLen );
		let theta = atan2( kz, kx );

		let sa0 = ocean.sysA[ 0 ]; let sb0 = ocean.sysB[ 0 ];
		let sa1 = ocean.sysA[ 1 ]; let sb1 = ocean.sysB[ 1 ];

		let S0 = jonswap( omega, sa0, sb0 ) * directionSpectrum( theta, omega, sa0, sb0 ) * shortWavesFade( kLen, sb0 );
		let S1 = jonswap( omega, sa1, sb1 ) * directionSpectrum( theta, omega, sa1, sb1 ) * shortWavesFade( kLen, sb1 );
		let S = max( S0 + S1, 0.0 );

		// E|h0|^2 = S(k) dk^2 / 2 so that var(height) = sum S(k) dk^2 (h has both +k and -k terms)
		let amp = sqrt( S * abs( dOmega ) / kLen * dk * dk ) * 0.5;

		// gaussian random pair (Box-Muller)
		let seed = u32( idx ) * 4u + ocean.seed * 7919u;
		let u1 = fftToUnit( fftPcg( seed ) );
		let u2 = fftToUnit( fftPcg( seed + 1u ) );
		let r = sqrt( log( u1 ) * -2.0 );
		let g0 = r * cos( u2 * TWO_PI );
		let g1 = r * sin( u2 * TWO_PI );

		outH = vec4f( g0 * amp, g1 * amp, 0.0, 0.0 );
		outW = vec4f( kx, kz, 1.0 / kLen, omega );
	}

	h0[ idx ] = outH;
	waveData[ idx ] = outW;
}`}),this.conjugateKernel=new A({label:`Ocean Conjugate`,bindings:{h0:n(this.h0),tmp:n(this.tmp)},workgroupSize:[16,16,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let x = i32( gid.x ); let y = i32( gid.y ); let c = i32( gid.z );
	let base = c * ${J*J};
	let idx = base + y * ${J} + x;
	let xm = ( ${J} - x ) % ${J};
	let ym = ( ${J} - y ) % ${J};
	let idxm = base + ym * ${J} + xm;
	let hm = h0[ idxm ].xy;
	let cur = h0[ idx ].xy;
	tmp[ idx ] = vec4f( cur.x, cur.y, hm.x, - hm.y );
}`}),this.copyH0Kernel=new A({label:`Ocean Copy H0`,bindings:{h0:n(this.h0),tmp:n(this.tmp),foam:n(this.foam)},workgroupSize:[16,16,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let idx = gid.z * ${J*J}u + gid.y * ${J}u + gid.x;
	h0[ idx ] = tmp[ idx ];
	foam[ idx ] = 0.0;
}`});let r=``;for(let e=0;e<Tt;e++){let t=1<<e;r+=`
	{
		let pos = t & ${t-1}u;
		let i = ( ( t >> ${e}u ) << ${e+1}u ) | pos;
		let j = i + ${t}u;
		let ang = f32( pos ) * ${(Math.PI/t).toFixed(12)};
		let w = vec2f( cos( ang ), sin( ang ) );
		let i2 = i * 2u; let j2 = j * 2u;
		let a0 = fftShared[ i2 ]; let a1 = fftShared[ i2 + 1u ];
		let b0 = fftCmul2( fftShared[ j2 ], w ); let b1 = fftCmul2( fftShared[ j2 + 1u ], w );
		fftShared[ i2 ] = a0 + b0;
		fftShared[ i2 + 1u ] = a1 + b1;
		fftShared[ j2 ] = a0 - b0;
		fftShared[ j2 + 1u ] = a1 - b1;
		workgroupBarrier();
	}`}let i=`var<workgroup> fftShared: array<vec4f, ${J*2}>;\n`;this.rowKernel=new A({label:`Ocean FFT Rows`,modules:[t],bindings:{...e,h0:n(this.h0),waveData:n(this.waveData),tmp:n(this.tmp)},workgroupSize:[Et,1,1],code:At+i+`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let t = lid.x;
	let row = wid.x;
	let c = wid.y;
	let base = c * ${J*J}u + row * ${J}u;
	let time = ocean.time;

	for ( var e = 0u; e < 2u; e++ ) {
		let x = t + e * FFT_HALF;
		let idx = base + x;
		let w = waveData[ idx ];
		let hv = h0[ idx ];
		let ph = w.w * time;
		let cs = cos( ph ); let sn = sin( ph );

		// h = h0 * e^{i w t} + conj(h0(-k)) * e^{-i w t}
		let hr = hv.x * cs - hv.y * sn + hv.z * cs + hv.w * sn;
		let hi = hv.x * sn + hv.y * cs - hv.z * sn + hv.w * cs;

		let kx = w.x; let kz = w.y; let ik = w.z;
		let fx = kx * ik; let fz = kz * ik;

		// Dx_hat = i kx/k h, Dz_hat = i kz/k h  ->  c0 = Dx + i Dz
		let c0 = vec2f( - ( fx * hi + fz * hr ), fx * hr - fz * hi );
		// c1 = Dy + i dDx/dz,  dDx/dz_hat = -kx kz / k h
		let q = - ( kx * kz * ik );
		let c1 = vec2f( hr - q * hi, hi + q * hr );
		// c2 = dDy/dx + i dDy/dz
		let c2 = vec2f( - ( kx * hi + kz * hr ), kx * hr - kz * hi );
		// c3 = dDx/dx + i dDz/dz
		let a = - ( kx * kx * ik ); let b = - ( kz * kz * ik );
		let c3 = vec2f( a * hr - b * hi, a * hi + b * hr );

		let r = fftBitReverse8( x ) * 2u;
		fftShared[ r ] = vec4f( c0, c1 );
		fftShared[ r + 1u ] = vec4f( c2, c3 );
	}

	workgroupBarrier();
${r}

	for ( var e = 0u; e < 2u; e++ ) {
		let x = t + e * FFT_HALF;
		let o = ( base + x ) * 2u;
		tmp[ o ] = fftShared[ x * 2u ];
		tmp[ o + 1u ] = fftShared[ x * 2u + 1u ];
	}
}`});let a=(e,t)=>({storageTexture:e,access:`write`,view:{dimension:`2d-array`,baseMipLevel:t,mipLevelCount:1}});this.columnKernel=new A({label:`Ocean FFT Columns`,modules:[t],bindings:{...e,tmp:n(this.tmp),foam:n(this.foam),mipSrc:n(this.mipSrc),dispOut:a(this.displacementTexture,0),derivOut:a(this.derivativeTexture,0)},workgroupSize:[Et,1,1],code:At+i+`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let t = lid.x;
	let col = wid.x;
	let c = wid.y;
	let base = c * ${J*J}u;

	for ( var e = 0u; e < 2u; e++ ) {
		let y = t + e * FFT_HALF;
		let idx = base + y * ${J}u + col;
		let r = fftBitReverse8( y ) * 2u;
		fftShared[ r ] = tmp[ idx * 2u ];
		fftShared[ r + 1u ] = tmp[ idx * 2u + 1u ];
	}

	workgroupBarrier();
${r}

	let lambda = ocean.choppiness;
	for ( var e = 0u; e < 2u; e++ ) {
		let y = t + e * FFT_HALF;
		let idx = base + y * ${J}u + col;
		let sign = select( -1.0, 1.0, ( ( col + y ) & 1u ) == 0u );
		let A = fftShared[ y * 2u ] * sign;
		let B = fftShared[ y * 2u + 1u ] * sign;

		let Dx = A.x; let Dz = A.y; let Dy = A.z; let Dxz = A.w;
		let Dyx = B.x; let Dyz = B.y; let Dxx = B.z; let Dzz = B.w;

		let jxx = lambda * Dxx + 1.0;
		let jzz = lambda * Dzz + 1.0;
		let jxz = lambda * Dxz;
		let J = jxx * jzz - jxz * jxz;

		// Persistent foam: generated where the surface compresses (J < bias),
		// then slowly decays so whitecaps leave trailing foam patches.
		let prev = foam[ idx ];
		let gen = sat( ( ocean.foamBias - J ) * ocean.foamGain );
		let f = prev * exp( - ocean.foamDecay * frame.dt ) + gen * ocean.foamAdd * frame.dt;
		let fNew = clamp( max( f, gen * 0.5 ), 0.0, 1.5 );
		foam[ idx ] = fNew;

		let uv = vec2u( col, y );
		let vDisp = vec4f( lambda * Dx, Dy, lambda * Dz, fNew );
		let vDeriv = vec4f( Dyx, Dyz, lambda * Dxx, lambda * Dzz );
		textureStore( dispOut, uv, c, vDisp );
		textureStore( derivOut, uv, c, vDeriv );
		mipSrc[ idx * 2u ] = vDisp;
		mipSrc[ idx * 2u + 1u ] = vDeriv;
	}
}`});let o=(e,t,n,r,i)=>{let a=n*2,o=``;return t?o=`${t}[ ly * ${n}u + lx ] = v;`:r===5&&(o=`mipMid[ ( c * 64u + gy * 8u + gx ) * 2u + ${i}u ] = v;`),`
	if ( lx < ${n}u && ly < ${n}u ) {
		let i = ly * ${2*a}u + lx * 2u;
		let v = ( ${e}[ i ] + ${e}[ i + 1u ] + ${e}[ i + ${a}u ] + ${e}[ i + ${a+1}u ] ) * 0.25;
		textureStore( out${r}, vec2u( gx * ${n}u + lx, gy * ${n}u + ly ), c, v );
		${o}
	}`},s=(e,t)=>new A({label:`Ocean Mips A`,bindings:{mipSrc:n(this.mipSrc),mipMid:n(this.mipMid),out1:a(e,1),out2:a(e,2),out3:a(e,3),out4:a(e,4),out5:a(e,5)},workgroupSize:[16,16,1],code:`
var<workgroup> s1: array<vec4f, 256>;
var<workgroup> s2: array<vec4f, 64>;
var<workgroup> s3: array<vec4f, 16>;
var<workgroup> s4: array<vec4f, 4>;
fn src( c: u32, x: u32, y: u32 ) -> vec4f { return mipSrc[ ( c * ${J*J}u + y * ${J}u + x ) * 2u + ${t}u ]; }
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let lx = lid.x; let ly = lid.y;
	let gx = wid.x; let gy = wid.y; let c = wid.z;
	let x1 = gx * 16u + lx; let y1 = gy * 16u + ly;
	let x0 = x1 * 2u; let y0 = y1 * 2u;
	let v1 = ( src( c, x0, y0 ) + src( c, x0 + 1u, y0 ) + src( c, x0, y0 + 1u ) + src( c, x0 + 1u, y0 + 1u ) ) * 0.25;
	textureStore( out1, vec2u( x1, y1 ), c, v1 );
	s1[ ly * 16u + lx ] = v1;
	workgroupBarrier();
${o(`s1`,`s2`,8,2,t)}
	workgroupBarrier();
${o(`s2`,`s3`,4,3,t)}
	workgroupBarrier();
${o(`s3`,`s4`,2,4,t)}
	workgroupBarrier();
${o(`s4`,null,1,5,t)}
}`}),c=(e,t)=>new A({label:`Ocean Mips B`,bindings:{mipMid:n(this.mipMid),out6:a(e,6),out7:a(e,7),out8:a(e,8)},workgroupSize:[8,8,1],code:`
var<workgroup> s5: array<vec4f, 64>;
var<workgroup> s6: array<vec4f, 16>;
var<workgroup> s7: array<vec4f, 4>;
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let lx = lid.x; let ly = lid.y; let c = wid.z;
	let gx = 0u; let gy = 0u;
	s5[ ly * 8u + lx ] = mipMid[ ( c * 64u + ly * 8u + lx ) * 2u + ${t}u ];
	workgroupBarrier();
${o(`s5`,`s6`,4,6,t)}
	workgroupBarrier();
${o(`s6`,`s7`,2,7,t)}
	workgroupBarrier();
${o(`s7`,null,1,8,t)}
}`});this.mipKernelsA=[s(this.displacementTexture,0),s(this.derivativeTexture,1)],this.mipKernelsB=[c(this.displacementTexture,0),c(this.derivativeTexture,1)]}update(e){let t=this.cascades;if(this.needsSpectrum){this.needsSpectrum=!1;let e=[J/16,J/16,t];this.initSpectrumKernel.dispatch(e),this.conjugateKernel.dispatch(e),this.copyH0Kernel.dispatch(e)}this.time.value+=e*this.timeScale,y.computePass(`Ocean FFT`,e=>{this.rowKernel.dispatch([J,t,1],{pass:e}),this.columnKernel.dispatch([J,t,1],{pass:e});for(let n of this.mipKernelsA)n.dispatch([J/32,J/32,t],{pass:e});for(let n of this.mipKernelsB)n.dispatch([1,1,t],{pass:e})})}sampleDisplacement(e,t=null,n=null){let r=[];for(let i=0;i<this.cascades;i++){let a=`textureSampleLevel( oceanDisplacement, smpLinearRepeat, ( ${e} ) / ocean.sizes[ ${i} ].x, ${i}, ${t??`0.0`} ).xyz`;n&&(a+=` * ( ${n[i]} )`),r.push(a)}return`( `+r.join(` + `)+` )`}},Mt=class{constructor({fft:e,cdlod:r,foamTexture:i}){this.fft=e,this.cdlod=r,this.foamTexture=i,this.shore=null,this.wake=null,this.terrain=null,this.detail=null,this.shoreSim=null,this.foamShading=null,this.params=new n(`WaterSurfaceParams`,{amplitude:[`f32`,1],slopeScale:[`f32`,1],foamCoverage:[`f32`,1],foamSharpness:[`f32`,2.2],foamScale:[`f32`,.09]},{label:`waterSurface`});let a=this.params.fields;this.amplitude=a.amplitude,this.slopeScale=a.slopeScale,this.foamCoverage=a.foamCoverage,this.foamSharpness=a.foamSharpness,this.foamScale=a.foamScale,this.foamWeights=[.35,.45,.5,.25];let o=[],s=[];for(let t=0;t<e.cascades;t++)o.push(Math.min(40,e.sizes[t]*.08)),s.push([0,.05,.25,.5][t]??.5);let c=e=>`array<f32, ${e.length}>( ${e.map(e=>e.toFixed(5)).join(`, `)} )`;this.attenuationModule=new j({name:`waterSurfaceAttenuation`,deps:[t],code:`
fn waterSurfaceCascadeAttenuation( c: i32, depth: f32 ) -> f32 {
	let d0 = ${c(o)};
	let floorAmt = ${c(s)};
	let a = smoothstep( 0.0, d0[ c ], depth );
	return mix( floorAmt[ c ] * smoothstep( 0.0, 0.6, depth ), 1.0, a );
}
`}),this._module=null}get surfFoam(){let e=this.foamShading;if(e&&e.module)return e;if(typeof e==`function`){let t=e({});if(t&&t.isShaderModule)return{module:t};if(t&&t.module)return t}return null}get module(){return this._module||=this._buildModule(),this._module}_buildModule(){let e=this.fft,n=e.cascades,r=!!this.terrain,i=!!this.shore,a=!!this.wake,o=!!this.detail,s=this.surfFoam,c=!!this.shoreSim,l=this.cdlod.module.name,u=l[0].toUpperCase()+l.slice(1)+`Vertex`,d=e=>Number(e).toFixed(6),f=``;for(let t=0;t<n;t++){let n=e.sizes[t]/256;f+=`
	{
		// band-limit to the mesh spacing to avoid aliasing / swimming
		let level = max( log2( spacing / ${d(n)} ) + 0.7, 0.0 );
		let att = waterSurfaceCascadeAttenuation( ${t}, depth );
		let uv = worldXZ / ocean.sizes[ ${t} ].x;
		let s = textureSampleLevel( oceanDisplacement, smpLinearRepeat, uv, ${t}, level );
		disp += s.xyz * att;
		// foam coverage is smooth enough to evaluate per vertex (sampled at a fixed detail level,
		// the displacement sample itself from there on)
		var fv = s.w;
		if ( level < 1.5 ) { fv = textureSampleLevel( oceanDisplacement, smpLinearRepeat, uv, ${t}, 1.5 ).w; }
		foam += fv * ${d(this.foamWeights[t]??.25)} * att;
	}`}let p=`
const WATER_SHORE_DEEP: f32 = 26.0; // m: ShoreWaves' envelope smoothstep( 26, 13, depth ) is 0 beyond

struct WaterSurfaceVertex {
	position: vec3f,
	lagXZ: vec2f,
	height: f32,
	depth: f32,
	foam: f32,
	shoreN: vec3f,
	shoreFoam: f32,
	swash: f32,
	surfMask: vec2f, // clear plunging face, whitewater roller relief (m)
};

// depth of the sea floor below mean sea level at xz (m)
fn waterSurfaceSeaDepth( xz: vec2f ) -> f32 {
	return ${r?`frame.seaLevel - terrainHeightAt( xz )`:`500.0`};
}

fn waterSurfaceVertex( node: vec4f, grid: vec2f ) -> WaterSurfaceVertex {
	let lod: ${u} = ${l}Morph( node, grid, frame.cameraPos, 0.0 );
	let worldXZ = lod.worldXZ;
	let spacing = lod.spacing;
	let ground = ${r?`terrainHeightAt( worldXZ )`:`-500.0`};
	let depth = ${r?`frame.seaLevel - ground`:`500.0`};

	var disp = vec3f( 0.0 );
	var foam = 0.0;
${f}

	disp *= waterSurface.amplitude;

	var extra = vec3f( 0.0 );
	var shoreN = vec3f( 0.0, 1.0, 0.0 );
	var shoreFoam = 0.0;
	var swash = 0.0;
	var surfMask = vec2f( 0.0 ); // clear plunging face, whitewater roller relief (m)
${i?`
	// Offshore of WATER_SHORE_DEEP the shore waves have faded out completely (their envelope is 0 from 26 m
	// of depth, see ShoreWaves) and there is no swash: most of the sea skips their evaluation.
	let nearShore = depth < WATER_SHORE_DEEP;
	var swashLevel = -1e4;
	if ( nearShore ) {
		let sw = shoreEvaluate( worldXZ, depth, ground );
		extra += sw.disp;
		shoreN = clamp( sw.nShore, vec3f( -1.0 ), vec3f( 1.0 ) );
		// (the foam line on the swash front is added per pixel in the water shader: on this coarse mesh
		// it would end short of the front and follow the triangles)
		shoreFoam = sw.foam;
		surfMask = vec2f( sw.face, sw.roller );
		swashLevel = sw.swashLevel;
	}`:``}
${a?`	extra += wakeDisplacement( worldXZ );`:``}

	var total = disp + extra;
	var y = frame.seaLevel + total.y;
${i?`
	if ( nearShore ) {
		// thin run-up sheet on the sand: take whichever surface is higher (smooth max)
		let k = 0.04;
		// no run-up sheet on steep rock (cliffs, sea stacks): waves break against it instead
		let nr = ${r?`terrainNormalRockLevel( worldXZ, 0.0 )`:`vec4f( 0.0 )`};
		let gentle = ${r?`smoothstep( 0.45, 0.25, length( nr.xy ) )`:`1.0`};
		let hmx = sat( ( swashLevel - y ) / k * 0.5 + 0.5 ) * gentle;
		let smax = mix( y, swashLevel, hmx ) + hmx * ( 1.0 - hmx ) * k;
		swash = smoothstep( -0.02, 0.03, swashLevel - y );
		y = smax;
		// Where the sheet is the surface it is the sheet that is seen, not the wave below it: the sheet
		// lies on the sand (the sand's slope, no horizontal wave motion, no plunging face / roller).
		// Otherwise the backwash sheet over the lower beach face, exposed by the trough of the next
		// wave, keeps the trough's tilted normal and motion and reads as a separate dark strip
		// between the sea and the thin film further up.
		shoreN = normalize( mix( shoreN, vec3f( nr.x, 1.0, nr.y ), hmx ) );
		let still = 1.0 - hmx;
		total = vec3f( total.x * still, total.y, total.z * still );
		surfMask *= still;
	}`:``}
${r?`
	// hide the water sheet below dry land (beyond the swash zone)
	let below = select( ground - 0.06, min( ground - 2.0, frame.seaLevel - 1.0 ), depth < -3.0 );
	y = select( y, min( y, below ), y < ground );`:``}

	var o: WaterSurfaceVertex;
	o.position = vec3f( worldXZ.x + total.x, y, worldXZ.y + total.z );
	o.lagXZ = worldXZ;
	o.height = total.y;
	o.depth = depth;
	o.foam = foam;
	o.shoreN = shoreN;
	o.shoreFoam = shoreFoam;
	o.swash = swash;
	o.surfMask = surfMask;
	return o;
}
`,m=``;for(let e=0;e<n;e++){let t=`waterSurfaceCascadeAttenuation( ${e}, depth )`;o&&e>=n-2?t+=` * rough`:o&&e===n-3&&(t+=` * mix( 1.0, rough, 0.4 )`),m+=`\td += textureSample( oceanDerivatives, smpAniso4Repeat, lagXZ / ocean.sizes[ ${e} ].x, ${e} ) * ( ${t} );\n`}let h=n-1,g=e.sizes[h],_=7.3,v=3.1,y=g/_/256,b=g/v/256,x=(e,t)=>`vec2f( ${e}.x * ${d(Math.cos(t))} - ${e}.y * ${d(Math.sin(t))}, ${e}.x * ${d(Math.sin(t))} + ${e}.y * ${d(Math.cos(t))} )`,S=`
struct WaterSurfaceFrag {
	normal: vec3f,
	foam: f32,
	coverage: f32,
	slopes: vec2f,
	jacobian: f32,
	rough: f32,
	aeration: f32,
	gust: f32,
	slick: f32,
${s?`	foamInfo: SurfFoamInfo,`:``}
};

// extraFoam: foam carried by the water (ShoreSim); simState: ShoreSim.sample() here; surfMask
// (clear face of a plunging wave, whitewater roller relief, from the vertex stage)
fn waterSurfaceFragment( lagXZ: vec2f, footprint: f32, depth: f32, vertexFoam: f32, shoreN: vec3f, shoreFoam: f32, extraFoam: f32, simState: vec4f, surfMask: vec2f, P: vec3f ) -> WaterSurfaceFrag {
	var d = vec4f( 0.0 );
	var foamSum = 0.0;
	// the clear concave face of a plunging wave overhangs the trough: the foam carried by the
	// (depth-averaged, world-space) shore simulation below it is not on the face
	let face = ${i?`sat( surfMask.x )`:`0.0`};
	// (some of it stays: the lace of the previous wave is drawn up the face)
	let simFoam = ${c?`extraFoam * ( 1.0 - face * 0.72 )`:`0.0`};
	foamSum += simFoam;
	// bubbles mixed into the water (milky, turquoise, hides the bottom): surf and wake
	var aeration = 0.0;

	// world-space gusts / slicks modulate the short wind waves (non-repeating dark and bright patches)
${o?`	let det = seaDetailSample( lagXZ );
	let rough = det.rough;`:`	let rough = 1.0;`}

${m}
	d *= waterSurface.amplitude;
	var slopes = vec2f( d.x / max( d.z + 1.0, 0.2 ), d.y / max( d.w + 1.0, 0.2 ) );

	// Near-field capillary ripples. Within a few metres of the camera a pixel covers less than
	// the finest cascade's texel (~3 cm), so the surface looks glassy. Re-sample that cascade at
	// ~1 m and ~2.3 m tiles (rotated, so they never line up with it) wherever the footprint is
	// small. Damped in slicks with the short wind waves. Explicit LOD: this runs in a branch.
	let near = smoothstep( 0.04, 0.01, footprint ) * rough;
	if ( near > 0.002 ) {
		let c1 = textureSampleLevel( oceanDerivatives, smpLinearRepeat, ${x(`lagXZ`,.63)} * ${d(_/g)}, ${h}, max( log2( footprint / ${d(y)} ), 0.0 ) );
		let c2 = textureSampleLevel( oceanDerivatives, smpLinearRepeat, ${x(`lagXZ`,2.14)} * ${d(v/g)}, ${h}, max( log2( footprint / ${d(b)} ), 0.0 ) );
		// gradients back into world axes (transpose of the rotation)
		let g1 = c1.xy; let g2 = c2.xy;
		let g = ${x(`g1`,-.63)} * 0.55 + ${x(`g2`,-2.14)} * 0.35;
		slopes += g * near;
	}
	let jac = ( d.z + 1.0 ) * ( d.w + 1.0 );
${a?`
	{
		let w = wakeFragment( lagXZ );
		slopes += w.slopes;
		foamSum += w.foam;
		aeration += w.aeration;
	}`:``}

	// base normal: large shoreline waves (per-vertex, can overhang) perturbed by FFT detail
	var normal: vec3f;
	var baseNormal = vec3f( 0.0, 1.0, 0.0 );
${i?`
	{
		// On a coarse mesh the shore normal can flip between the vertices of a folding crest: the
		// interpolated vector then cancels out (or is NaN). Keep it finite and facing up; NaN
		// would otherwise surface as a white-hot cell after the output clamp.
		let sn = clamp( shoreN, vec3f( -1.0 ), vec3f( 1.0 ) ) + vec3f( 0.0, 1e-3, 0.0 );
		let Ns0 = sn / max( length( sn ), 1e-4 );
		let Ns = normalize( vec3f( Ns0.x, max( Ns0.y, 0.12 ), Ns0.z ) );
		baseNormal = Ns;
		// the ripples and chop ride on the wave: the detail normal is rotated onto the tilted face
		// (reoriented normal mapping) instead of being flattened by it, so a steep face keeps the
		// full texture of the sea surface rather than turning into smooth plastic
		let nd = normalize( vec3f( - slopes.x, 1.0, - slopes.y ) );
		let tq = Ns + vec3f( 0.0, 1.0, 0.0 );
		let uq = vec3f( slopes.x, 1.0, slopes.y ) * nd.y;
		normal = normalize( tq * ( dot( tq, uq ) / tq.y ) - uq );
		foamSum += shoreFoam * ${c?`0.55`:`1.0`};
		// the roller and the water behind the plunge point are full of bubbles, decaying behind the
		// bore with the foam it sheds; the clear face of a plunging wave is not
		aeration += sat( shoreFoam * 1.2 + simFoam * 0.7 ) * ( 1.0 - face ) * smoothstep( -0.1, 0.3, depth );
	}`:`
	normal = normalize( vec3f( - slopes.x, 1.0, - slopes.y ) );`}

	// whitecaps: persistent (per vertex) + fresh where the surface is compressed right now;
	// more of them inside gusts, plus windrow lines in fresh wind
	let fresh = sat( ( ocean.foamBias - 0.15 - jac ) * 2.0 );
	var whitecaps = vertexFoam + fresh;
${o?`	whitecaps = whitecaps * mix( 0.5, 1.5, det.gust ) + det.streak * 0.5;`:``}
	let coverage = sat( ( foamSum + whitecaps ) * waterSurface.foamCoverage );

	// foam pattern: an irregular bubbly mat thresholded by coverage, so foam grows, tears into
	// lace and dissolves naturally
	let fuv = lagXZ * waterSurface.foamScale;
	let p1 = textureSample( waterFoamTex, smpAniso4Repeat, fuv );
	// second layer at another scale, rotated, to break repetition
	let r2 = vec2f( fuv.x * 0.8 - fuv.y * 0.6, fuv.x * 0.6 + fuv.y * 0.8 );
	let p2 = textureSample( waterFoamTex, smpAniso4Repeat, r2 * 2.37 + vec2f( 0.31, 0.77 ) );
	let pattern = p1.x * 0.62 + p2.x * 0.38;
	let thresh = 1.05 - coverage * 1.1;
	let soft = 0.06 + footprint * 0.1;
	let detail = smoothstep( thresh - soft, thresh + soft, pattern ) * ( p1.y * 0.25 + 0.8 );
	// at distance the pattern averages out -> use coverage directly
	let far = smoothstep( 0.15, 1.2, footprint );
	var foam = mix( detail, coverage * 0.85, far );

	var o: WaterSurfaceFrag;
${s?`
	// foam look (surf zone whitewater / lace, see SurfFoam)
	var fa: SurfFoamArgs;
	fa.coverage = coverage; fa.foam = foam; fa.footprint = footprint; fa.depth = depth; fa.bubbles = p1.y;
	fa.lagXZ = lagXZ; fa.normal = normal; fa.baseNormal = baseNormal;
	fa.fresh = ${i?`shoreFoam`:`0.0`}; fa.sim = simFoam; fa.simState = simState; fa.roller = ${i?`surfMask.y`:`0.0`}; fa.P = P;
	o.foamInfo = surfFoamShading( fa );
	foam = o.foamInfo.foam;`:``}

	o.normal = normal;
	o.foam = foam;
	o.coverage = coverage;
	o.slopes = slopes;
	o.jacobian = jac;
	o.rough = rough;
	o.aeration = sat( aeration );
	o.gust = ${o?`det.gust`:`0.5`};
	o.slick = ${o?`det.slick`:`0.0`};
	return o;
}
`;return new j({name:`waterSurface`,deps:[t,e.module,this.cdlod.module,this.attenuationModule,r&&this.terrain.module,i&&this.shore.module,a&&this.wake.module,o&&this.detail.module,s&&s.module],uniforms:this.params,uniformName:`waterSurface`,bindings:{waterFoamTex:{texture:this.foamTexture}},code:p+S})}seaDepth(e){return`waterSurfaceSeaDepth( ${e} )`}cascadeAttenuation(e,t){return`waterSurfaceCascadeAttenuation( ${e}, ${t} )`}},Nt=.4,Pt={left:.15,right:.15,bottom:.6,top:0},Ft={cx:(Pt.right-Pt.left)/2,cy:(Pt.top-Pt.bottom)/2,sx:1+(Pt.left+Pt.right)/2,sy:1+(Pt.top+Pt.bottom)/2},It=new D().set(1/Ft.sx,0,0,-Ft.cx/Ft.sx,0,1/Ft.sy,0,-Ft.cy/Ft.sy,0,0,1,0,0,0,0,1),Lt=new D,Rt=new S,zt=new x,Bt=class{constructor({meshRenderer:e,scene:t,camera:n,sceneRenderer:r,scale:i=.5}){this.meshRenderer=e,this.scene=t,this.camera=n,this.sceneRenderer=r,this.scale=i,this.enabled=!0,this.guard=Ft,this._camera=Object.create(n),this._camera.projectionMatrix=new D,this.block=ne(`refraction`),this.target=new o(1,1,{colors:[`rgba16float`],depth:k,label:`refraction`}),this.texture=this.target.texture,this.depthTexture=this.target.depthTexture,this._clearColors=[[0,0,0,0]],this._filter=e=>{let t=e.material;return t.underwaterLighting===`none`||t.isWaterMaterial?!1:e.isInstancedMesh?this._instancedMinY(e)<this._clipY:!e.geometry.attributes.position||Rt.copy(this._localBox(e)).applyMatrix4(e.matrixWorld).min.y<this._clipY},this._boxes=new WeakMap,this._instBoxes=new WeakMap,this._clipY=0,this._defines={REFRACTION_CLIP:1,REFRACTION_CLIP_MARGIN:Nt}}_instancedMinY(e){let t=e.instanceMatrix,n=this._instBoxes.get(e);return(!n||n.version!==(t.version||0)||n.count!==e.count||n.array!==t.array)&&(e.computeBoundingBox(),n={version:t.version||0,count:e.count,array:t.array,box:e.boundingBox.clone()},this._instBoxes.set(e,n)),n.count?Rt.copy(n.box).applyMatrix4(e.matrixWorld).min.y:1/0}_localBox(e){let t=e.geometry,n=t.drawRange||{start:0,count:1/0},r=this._boxes.get(e);if(r&&r.geometry===t&&r.start===n.start&&r.count===n.count&&r.version===(t.attributes.position.version||0))return r.box;let i=new S,a=t.attributes.position;if(n.start===0&&(n.count===1/0||n.count===null))t.boundingBox||t.computeBoundingBox(),i.copy(t.boundingBox);else{let e=t.index?t.index.array:null,r=e?e.length:a.count,o=Math.min(r,n.start+(n.count??1/0));for(let t=n.start;t<o;t++){let n=e?e[t]:t;zt.set(a.getX(n),a.getY(n),a.getZ(n)),i.expandByPoint(zt)}}return this._boxes.set(e,{geometry:t,start:n.start,count:n.count,version:a.version||0,box:i}),i}render(e){let t=this.sceneRenderer,n=this.guard,r=Math.max(1,Math.round(t.width*this.scale*n.sx)),i=Math.max(1,Math.round(t.height*this.scale*n.sy));(this.target.width!==r||this.target.height!==i)&&this.target.setSize(r,i),this._clipY=e+Nt;let a=this.target,o=v.fields,s=this._camera;s.projectionMatrix.multiplyMatrices(It,this.camera.projectionMatrix),Lt.multiplyMatrices(It,o.prevViewProjNoJitter.value),re(s,r,i,{jitterX:o.jitter.value.x/n.sx*r/2,jitterY:o.jitter.value.y/n.sy*i/2,prevViewProj:Lt,prevCameraPos:o.prevCameraPos.value,block:this.block}),this.meshRenderer.render(this.scene,{label:`refraction`,kind:`color`,camera:s,frameBlock:this.block,colorViews:[a.texture.view()],colorFormats:a.formats,clearColors:this._clearColors,depthView:a.depthTexture.view(),depthFormat:k,clearDepth:0,layerMask:this.enabled?1<<C.OPAQUE:0,filter:this._filter,defines:this._defines})}},Y=1.333,Vt=new j({name:`waterFresnel`,deps:[t],code:`
fn fresnelDielectric( cosI: f32, eta: f32 ) -> f32 {
	let c = clamp( cosI, 0.0, 1.0 );
	let g2 = eta * eta - 1.0 + c * c;
	let tir = g2 < 0.0;
	let g = sqrt( max( g2, 0.0 ) );
	let a = ( g - c ) / ( g + c );
	let b = ( c * ( g + c ) - 1.0 ) / ( c * ( g - c ) + 1.0 );
	return select( 0.5 * ( a * a ) * ( b * b + 1.0 ), 1.0, tir );
}

fn waterPhaseHG( cosT: f32, g: f32 ) -> f32 {
	let g2 = g * g;
	return ( ( 1.0 - g2 ) / ( 4.0 * PI ) ) / pow( max( 1.0 + g2 - cosT * 2.0 * g, 1e-4 ), 1.5 );
}

fn viewPositionFromViewZ( uv: vec2f, viewZ: f32 ) -> vec3f {
	let ndc = vec2f( uv.x * 2.0 - 1.0, ( 1.0 - uv.y ) * 2.0 - 1.0 );
	let p00 = frame.proj[ 0 ][ 0 ];
	let p11 = frame.proj[ 1 ][ 1 ];
	return vec3f( ndc.x / p00, ndc.y / p11, -1.0 ) * ( - viewZ );
}
`}),Ht=class extends T{constructor({surface:e,sky:t,sceneCopy:n,sceneDepthHalf:r=null,refraction:i=null,reflection:a=null,hullMask:o=null,hullMaskActive:s=null}){super({name:`water`,lit:!1,side:`double`,transparent:!1,blending:`none`,depthWrite:!0,defines:{IS_WATER:1},attributes:{nodeData:`vec4f`},varyings:{vLagXZ:`vec2f`,vWaveH:`f32`,vSeaDepth:`f32`,vFoam:`f32`,vShoreN:`vec3f`,vShoreFoam:`f32`,vSurfMask:`vec2f`},uniforms:{backscatter:[`f32`,.035],sss:[`f32`,1],refraction:[`f32`,.06],foamIntensity:[`f32`,1],waterRoughness:[`f32`,.035],reflectionStrength:[`f32`,1],ssr:[`f32`,1],debugMode:[`i32`,0],hullActive:[`f32`,0]}}),this.isWaterMaterial=!0,this.lightingHooks=!1,this.waterSurface=e,this.sky=t,this.reflection=a,this.clouds=null,this.cheap=!1,this.cameraWaterHeightNode=null;let c=this.uniforms;this.params={absorption:_.waterAbsorption,scattering:_.waterScattering,backscatter:c.backscatter,sss:c.sss,refraction:c.refraction,foamIntensity:c.foamIntensity,roughness:c.waterRoughness,reflectionStrength:c.reflectionStrength,ssr:c.ssr},this.debugMode=c.debugMode,this.sceneDepthTexture=n.depthTexture,this.sceneColorTexture=n.texture,this.sceneDepthHalfTexture=r,this.refraction=i,this.hullMaskTexture=o,this.hullMaskActive=s,s&&(this.uniformBlock.fields.hullActive=s),this._built=!1}get _hullOn(){return this._hull?this.hullOverride!==void 0&&this.hullOverride!==null?!!this.hullOverride:this.hullMaskActive.value>.5:!1}pipelineKey(){return this._built||this._build(),super.pipelineKey()+(this._hullOn?`.hull`:``)}allDefines(){return{...super.allDefines(),WATER_HULL:+!!this._hullOn}}_build(){this._built=!0;let e=this.waterSurface,n=this.sky,r=!!e.terrain,i=!!e.shore,a=!!e.shoreSim,o=!!e.surfFoam,s=!!(this.clouds&&this.clouds.module),c=!!(this.hullMaskTexture&&this.hullMaskActive),l=!!(this.reflection&&this.reflection.module);this.modules=[t,Vt,Kt,St,e.module,n&&n.module,s&&this.clouds.module,a&&e.shoreSim.module,l&&this.reflection.module,this.cameraWaterHeightNode&&this.cameraWaterHeightNode.module].filter(Boolean),this.bindings.waterSceneColor={texture:this.sceneColorTexture},this.bindings.waterSceneDepth={texture:this.sceneDepthTexture,sampleType:`unfilterable-float`},this.sceneDepthHalfTexture&&(this.bindings.waterSceneDepthHalf={texture:this.sceneDepthHalfTexture}),this.setDefine(`WATER_DEPTH_HALF`,+!!this.sceneDepthHalfTexture);let u=!!this.refraction;u&&(this.bindings.waterRefrColor={texture:this.refraction.texture},this.bindings.waterRefrDepth={texture:this.refraction.depthTexture,sampleType:`unfilterable-float`}),this.setDefine(`WATER_REFRACTION`,+!!u),c&&(this.bindings.waterHullMask={texture:this.hullMaskTexture,sampleType:`unfilterable-float`}),this._hull=c,this.vertex=`
	let r = waterSurfaceVertex( v.nodeData, v.position.xz );
	v.useWorld = true;
	v.worldPos = r.position;
	v.worldNormal = vec3f( 0.0, 1.0, 0.0 );
	o.vLagXZ = r.lagXZ;
	o.vWaveH = r.height;
	o.vSeaDepth = r.depth;
	o.vFoam = r.foam;
	o.vShoreN = r.shoreN;
	o.vShoreFoam = r.shoreFoam;
	o.vSurfMask = r.surfMask;
`,this.output=this.cheap?`r.color = vec4f( 0.02, 0.05, 0.1, 1.0 ); r.mask = vec4f( 0.0, 1.0, 0.0, 1.0 );`:this._shadeWGSL({T:r,SH:i,SIM:a,SF:o,CL:s,HULL:c,REFL:l}),this.needsUpdate=!0}_shadeWGSL({T:e,SH:t,SIM:n,SF:r,CL:i,HULL:a,REFL:o}){this.waterSurface;let s=t,c=t,l=e&&t,u=this.cameraWaterHeightNode?String(this.cameraWaterHeightNode):`frame.cameraWaterHeight`;return`
	let pos = in.P;
	let screenUV = in.pixel * frame.invResolution;
	let posV = ( frame.view * vec4f( pos, 1.0 ) ).xyz;
	let lagXZ = in.vs.vLagXZ;
	let vDepth = in.vs.vSeaDepth;
	let vHeight = in.vs.vWaveH;
	// footprint of this pixel on the surface (m) — for filtering / roughness (uniform control flow)
	let footprint = max( length( fwidth( lagXZ ) ), 1e-4 );

#if WATER_HULL
	// No sea inside a hull: the surface behind the nearest face of the hull volume is water the hull
	// keeps out (without this it shows through the cockpit sole when the stern squats or the boat heels)
	if ( mat.hullActive > 0.5 && in.front ) {
		let mSize = vec2f( textureDimensions( waterHullMask ) );
		let hullDist = textureLoad( waterHullMask, vec2i( clamp( screenUV, vec2f( 0.0 ), vec2f( 0.9999 ) ) * mSize ), 0 ).x;
		if ( hullDist > 0.01 && length( pos - frame.cameraPos ) > hullDist - 0.02 ) { discard; }
	}
#endif

	let toCam = frame.cameraPos - pos;
	let dist = length( toCam );
	let V = toCam / dist;
	let L = frame.sunDir;
	// the sun light reaching the surface: sun colour x shadow maps (three's direct light), x clouds,
	// x the island's own shadow (heightfield horizon: the shadow map's range is too short to hold it)
	// (5-tap PCF: the waves break up any penumbra detail the contact-hardening filter would add)
	var sunLight = frame.sunColor * sunShadowPCF( pos, vec3f( 0.0, 1.0, 0.0 ), in.pixel );
${i?`	sunLight *= cloudsShadow( pos.xz );`:``}
${e?`	sunLight *= terrainSunShadowAt( pos );`:``}

	// water film thickness at this pixel and the distance to the swash front (ShoreWaves.swashEdge):
	// the sheet ends exactly on its analytic leading edge, not on the mesh triangles
	let groundH = ${e?`terrainHeightAt( pos.xz )`:`-500.0`};
	var thickness = ${e?`pos.y - groundH`:`10.0`};
	var frontD = 1e3;
	var swTau = 0.0;
	var swRt = 0.0;
${l?`	if ( vDepth < 1.0 ) {
		let tRaw = thickness;
		let se = shoreSwashEdge( pos.xz, thickness );
		thickness = se.x; frontD = se.y; swTau = se.z; swRt = se.w;
		// The draining sheet has no rounded front: it thins out over decimetres and breaks up where the
		// sand drains faster. The analytic front runs parallel to the shoreline; kept as a hard, smooth
		// edge (with the uprush's meniscus, rim and contact shadow) it read as a dark line ruled along
		// the beach between the foam and the wet sand.
		let backwash = smoothstep( 0.32, 0.46, swTau );
		if ( backwash > 0.0 && swRt > 0.0 && frontD < 3.0 ) {
			frontD += ( perlin2( pos.xz * 1.1 ) * 0.35 + perlin2( pos.xz * 3.7 + vec2f( 5.3, 1.9 ) ) * 0.15 ) * backwash;
			thickness = min( tRaw, frontD * mix( 0.08, 0.025, backwash ) );
		}
	}`:``}
	// the foam line riding the swash front, per pixel: a dense bubbly bead right at the edge while
	// the sheet runs up, a thinning lace behind it; weaker in the backwash (it sinks into the sand)
	let uprush = smoothstep( 0.46, 0.32, swTau );
	let bead = smoothstep( -0.01, 0.05, frontD ) * smoothstep( 0.6, 0.12, frontD );
	let trail = smoothstep( -0.01, 0.25, frontD ) * smoothstep( 2.2, 0.3, frontD );
	// patchy along the front (dense bunches and thin stretches), not an even white rope (only where
	// the edge foam below can be non-zero: it is weighted by the run-up and the shallow depth)
	var edgePatch = 1.0;
${l?`	if ( swRt > 0.0 && vDepth < 0.4 ) {
		edgePatch = smoothstep( -0.45, 0.55, perlin2( pos.xz * 0.42 ) ) * 0.7 + smoothstep( -0.3, 0.6, perlin2( pos.xz * 1.7 + vec2f( 3.1, 7.7 ) ) ) * 0.3;
	}`:``}
	let edgeFoam = ( bead * mix( 0.45, 1.1, uprush ) * mix( 0.35, 1.0, edgePatch ) + trail * mix( 0.12, 0.4, uprush ) * edgePatch ) * smoothstep( 0.0, 1.0, swRt ) * smoothstep( 0.4, -0.2, vDepth );
	// the meniscus: the last decimetre of the advancing sheet bends down to the sand
	let lipW = ( 1.0 - smoothstep( 0.0, 0.14, frontD ) ) * uprush;

	let simState = ${n?`shoreSimSample( pos.xz )`:`vec4f( 0.0 )`};
	let surf = waterSurfaceFragment( lagXZ, footprint, vDepth, in.vs.vFoam, in.vs.vShoreN, in.vs.vShoreFoam + edgeFoam, simState.x, simState, in.vs.vSurfMask, pos );
	var foam = surf.foam;
	// the whale's churned white water and flat fluke-print slick (WhaleWater.js)
	let whaleW = whaleWater( pos.xz );
	foam = max( foam, whaleW.x );

	// Which medium is the view ray in before it reaches this fragment? The water surface is a closed
	// interface: a front face (its air side towards the camera) is seen from the air, a back face from
	// the water. For the visible (nearest) fragment this is the medium the ray starts in at the near
	// clip plane, which is exactly how the clip plane slices the water. The winding can't be trusted
	// in folds of the choppy / breaking surface: there, and well above or below the surface, the
	// camera's own medium decides.
	let camH = frame.cameraPos.y - ${u};
${t?`	let folded = surf.jacobian < 0.1 || normalize( in.vs.vShoreN ).y < 0.35;`:`	let folded = surf.jacobian < 0.1;`}
	let nearSurface = abs( camH ) < 1.5;
	let viewFromBelow = select( camH < 0.0, ! in.front, nearSurface && ! folded );
	let seenFromBelow = select( 0.0, 1.0, viewFromBelow );
	// shading normal on the viewer's side of the interface. Triangle winding can't be trusted
	// (tiny self-intersections of the choppy FFT surface render as back faces seen from above),
	// so pick the side from the camera and bend facets that face away to grazing instead of
	// flipping them (a flipped normal turns a fold into a white sky-mirror patch).
	let Nup = normalize( mix( surf.normal, vec3f( 0.0, 1.0, 0.0 ), whaleW.y * 0.75 ) );
	let Nside = select( Nup, - Nup, viewFromBelow );
	let Nview = normalize( Nside + V * max( - dot( Nside, V ) + 0.03, 0.0 ) );

	// roughness from unresolved slope variance (Cox-Munk: mss = 0.003 + 0.00512 U)
	let mss = ( 0.003 + frame.windSpeed * 0.00512 ) * waterSurface.slopeScale;
	let kpx = PI / footprint;
	let unresolved = sat( log2( 110.0 / kpx ) / 9.0 );
	let roughVar = surf.rough * surf.rough;
	let alpha2 = ( mat.waterRoughness * mat.waterRoughness + mss * 2.0 * unresolved * roughVar + foam * 0.2 + surf.aeration * 0.03 ) * ( 1.0 - whaleW.y * 0.6 );
	// slope spread the mesh / normal maps can't show at this distance (for the reflection)
	let sigmaUnres = sqrt( mss * unresolved * roughVar );

	var outCol = vec3f( 0.0 );
	var ssrW = 0.0;
	var dbgPath = 0.0;
	var dbgScene = vec3f( 0.0 );
	var dbgSrc = vec3f( 0.0 ); // which image the seabed came from (debug view 12)
	var dbgRefr = vec3f( 0.0 ); // refraction image at the end point: coverage, depth > 0, behind (13)

	if ( ! viewFromBelow ) {

		// ================= ABOVE WATER =================
		// near the leading edge the surface bends down to meet the sand like a rounded bead
		// (meniscus), tilting the normal toward dry land
		let edgeW = max( ( 1.0 - smoothstep( 0.0, 0.006, thickness ) ) * uprush, lipW );
		let nr = ${e?`terrainNormalRock( pos.xz )`:`vec4f( 0.0 )`};
		let uphill = normalize( - vec2f( nr.x, nr.y ) + vec2f( 1e-5, 0.0 ) );
		let N = normalize( Nview + vec3f( uphill.x, 0.0, uphill.y ) * ( edgeW * edgeW * 0.7 ) );
		let NdV = max( dot( N, V ), 1e-4 );
		let F = fresnelDielectric( NdV, ${Y} );

		// ---- reflection
		let Rraw = reflect( - V, N );
		// unresolved facets tilt the average reflection toward the higher, darker sky: rough
		// patches (gusts) darken toward the horizon, slicks stay bright and mirror-like
		let Rup = max( Rraw.y, 0.004 ) + sigmaUnres * 1.3 * ( 1.0 - max( Rraw.y, 0.0 ) );
		let R = normalize( vec3f( Rraw.x, Rup, Rraw.z ) );
		// reflections pointing below the horizon hit other waves: fade toward a dark sea color
		let horizonOcc = max( smoothstep( -0.12, 0.08, Rraw.y ), smoothstep( 0.25, 0.06, thickness ) );
		// (unused where both its weights are 0: horizonOcc here, the rim at the swash front below)
		var skyRefl = vec3f( 0.0 );
		if ( horizonOcc > 0.0 || frontD < 0.1 ) { skyRefl = skyReflectionRadiance( R ); }
		var reflCol = mix( frame.horizonColor * 0.35, skyRefl, horizonOcc );

		// objects (pier, boat, hills, village) reflected from the screen; only rays close to the
		// horizon can hit anything, so steep reflections skip the march entirely
		// (looking down, F is tiny: the reflection can't be seen, skip the march)
		if ( Rraw.y < 0.45 && F > 0.05 && mat.ssr > 0.5 ) {
			let Rv = normalize( ( frame.view * vec4f( Rraw, 0.0 ) ).xyz );
			// (rays toward the camera get no weight: see facing in _waterSSR)
			if ( Rv.z < 0.5 ) {
				let r = _waterSSR( posV, Rv, pos.y, Rraw.y );
				reflCol = mix( reflCol, r.rgb, r.a );
				ssrW = r.a;
			}
		}
${o?`
		// planar reflection of scene objects (alpha = coverage)
		let rOffset = N.xz * 0.8 / max( dist, 1.0 ) * 4.0;
		let rs = reflectionSample( screenUV, rOffset );
		reflCol = mix( reflCol, rs.rgb, rs.a );`:``}

		reflCol *= mat.reflectionStrength;

		// ---- sun specular (GGX), sun light already includes shadowing
		let H = normalize( L + V );
		let NdL = max( dot( N, L ), 0.0 );
		let NdH = max( dot( N, H ), 0.0 );
		let VdH = max( dot( V, H ), 0.0 );
		let Fs = fresnelDielectric( VdH, ${Y} );
		let spec = _waterDGGX( NdH, alpha2 ) * _waterVSmithGGX( NdL, NdV, alpha2 ) * Fs * NdL;
		// physically the glint is ~1e5x brighter than the sky; clamp to stay inside fp16 range
		let sunSpec = sunLight * min( spec, 400.0 );

		// ---- refraction / water volume
		// Trace the refracted view ray (Snell) to the sea floor instead of using the straight
		// screen ray: at grazing angles the straight ray overestimates the water path ~10x.
		// view ray inside the water (unit, downward). Facets of a curling crest can refract it
		// upward on a coarse mesh; keep it heading down into the water body.
		let Tr = refract( - V, N, 1.0 / ${Y} );
		let Tv = normalize( vec3f( Tr.x, min( Tr.y, -0.08 ), Tr.z ) );
		let tDown = max( - Tv.y, 0.04 );
		let surfViewZ = posV.z;

		// water column below the surface along the refracted ray (terrain, 2 refinements)
${e?`		let L0 = max( pos.y - groundH, 0.0 ) / tDown;
		// deep water: the end point is capped at 80 m and the column is opaque long before, so the
		// refinements can't change the result
		var Lt = L0;
		if ( L0 < 100.0 ) {
			let L1 = max( pos.y - terrainHeightAt( pos.xz + Tv.xz * min( L0, 200.0 ) ), 0.0 ) / tDown;
			Lt = max( pos.y - terrainHeightAt( pos.xz + Tv.xz * min( L1 * 0.5 + L0 * 0.5, 200.0 ) ), 0.0 ) / tDown;
		}`:`		let Lt = 400.0;`}
		let Lter = clamp( Lt, 0.0, 400.0 );
		// thin breaking crests: the refracted ray leaves through the back of the wave into the sky
		let crestT = ${s?`shoreCrestPath( lagXZ, vDepth, Tv )`:`1e4`};
		let thruCrest = crestT < Lter;

		// project the refracted end point to the screen
		let pEnd = pos + Tv * min( Lter, 80.0 );
		let clipEnd = frame.proj * ( frame.view * vec4f( pEnd, 1.0 ) );
		let ndcEnd = clipEnd.xy / max( clipEnd.w, 1e-4 );
		let uvR = vec2f( ndcEnd.x * 0.5 + 0.5, ndcEnd.y * -0.5 + 0.5 );
		let onScreen = all( uvR > vec2f( 0.0 ) ) && all( uvR < vec2f( 1.0 ) );
		var uvF = screenUV;
		var dR = 0.0;
		var sceneCol = vec3f( 0.0 );
		var found = false;
#if WATER_REFRACTION
		// the scene below the water only (RefractionPass): nothing above the water (pier, rails, posts,
		// the boat) can hide the refracted end point. Coverage in alpha: bilinear across its edge, then
		// un-premultiplied, so the clip boundary blends instead of darkening.
		// The image extends past the screen (RefractionPass guard band): the refracted end points of the
		// pixels near the bottom edge land below the screen (light bends down into the water), and the
		// seabed there is drawn. Lookups project with this frame's jittered camera, as the image was.
		{
			let cj = frame.viewProj * vec4f( pEnd, 1.0 );
			let uvRc = _waterRefrUV( cj.xy / max( cj.w, 1e-4 ) );
			let rc = textureSampleLevel( waterRefrColor, smpLinearClamp, uvRc, 0.0 );
			let rSize = vec2f( textureDimensions( waterRefrDepth ) );
			let rd = textureLoad( waterRefrDepth, vec2i( min( uvRc * rSize, rSize - 1.0 ) ), 0 ).x;
			// only what lies behind this surface point can be seen through it: submerged parts of
			// objects in front of it (the hull of the boat you stand in, pier piles) would otherwise be
			// pasted onto the sea far out, wherever the end point lands on them (or off screen next to
			// them: the edge texel)
			dbgRefr = vec3f( rc.a, select( 0.0, 1.0, rd > 0.0 ), select( 0.0, 1.0, surfViewZ + viewDepth( rd ) > WATER_BEHIND ) );
			if ( rc.a > 0.5 && rd > 0.0 && surfViewZ + viewDepth( rd ) > WATER_BEHIND ) {
				sceneCol = rc.rgb / rc.a;
				uvF = uvR;
				dR = rd;
				found = true;
			} else if ( rc.a > 0.5 && rd > 0.0 ) {
				// the end point lies on something in front (a pile, a hull): what lies straight behind
				// this pixel, from the same (lit) source. The opaque copy shades deep seabed cheaply and
				// flickered against it as the piles passed in front while walking the pier.
				let uvS = _waterRefrUV( vec2f( screenUV.x * 2.0 - 1.0, 1.0 - screenUV.y * 2.0 ) );
				let rcS = textureSampleLevel( waterRefrColor, smpLinearClamp, uvS, 0.0 );
				let rdS = textureLoad( waterRefrDepth, vec2i( min( uvS * rSize, rSize - 1.0 ) ), 0 ).x;
				if ( rcS.a > 0.5 && rdS > 0.0 && surfViewZ + viewDepth( rdS ) > WATER_BEHIND ) {
					sceneCol = rcS.rgb / rcS.a;
					uvF = screenUV;
					dR = rdS;
					found = true;
				}
			}
		}
#endif
		if ( ! found ) {
			// nothing under the water there (shallows above the clip height, off screen): the opaque copy,
			// where the refracted sample lies behind the water surface, else the unrefracted pixel
			let dO = _waterSceneDepthAt( uvR );
			let valid = onScreen && surfViewZ + viewDepth( dO ) > WATER_BEHIND;
			uvF = select( screenUV, uvR, valid );
			dR = select( _waterSceneDepthAt( screenUV ), dO, valid );
			sceneCol = textureSampleLevel( waterSceneColor, smpLinearClamp, uvF, 0.0 ).rgb;
		} else {
			// Thin water (the swash film on the sand): the refraction offset is a few pixels at most and
			// nothing can stand between the film and the sand, so the opaque pass's own image of the sand
			// is the right one: it has the wet swash sand and its ripples, which the refraction image
			// draws as plain seabed and leaves out altogether above its clip height (0.4 m). Switching
			// between the two there drew a hard straight line across the wet sand along that height.
			let filmW = 1.0 - smoothstep( 0.04, 0.3, thickness );
			if ( filmW > 0.0 ) {
				let dO = _waterSceneDepthAt( uvR );
				let uvO = select( screenUV, uvR, onScreen && surfViewZ + viewDepth( dO ) > WATER_BEHIND );
				sceneCol = mix( sceneCol, textureSampleLevel( waterSceneColor, smpLinearClamp, uvO, 0.0 ).rgb, filmW );
			}
		}
		// (a branch: select() would evaluate the sky for every pixel)
		if ( thruCrest ) { sceneCol = skyReflectionRadiance( normalize( vec3f( Tv.x, max( abs( Tv.y ), 0.03 ), Tv.z ) ) ); }

		// objects in front of the sea floor (pylons, rocks, reef) shorten the path
		let qView = viewPositionFromViewZ( uvF, - viewDepth( dR ) );
		let qDist = length( qView - posV );
		var pathLen = clamp( min( Lter, qDist ), 0.0, 400.0 );
		pathLen = min( pathLen, crestT );
		dbgPath = pathLen;
		dbgScene = sceneCol;
		dbgSrc = select( vec3f( 1.0, 0.0, 0.0 ), vec3f( 0.0, 1.0, 0.0 ), found );

		// bubbles mixed into the water (the surf behind breakers, wakes): a strong scatterer, the water
		// turns milky turquoise and the bottom disappears (WaterSurface.fragment aeration)
		let aer = surf.aeration;
		// sand stirred up where the bores have just passed (the foam they left marks that water):
		// clouds of sediment, not a uniform tint
		let sandK = ${n?`sat( simState.x * 2.5 ) * 1.8 + 0.45`:`1.0`};
${c?`		// surf zone: sand and bubbles stirred up by the breakers (see ShoreWaves.surfMedium)
		let surfMed = shoreSurfMedium( pos.xz, vDepth );
		let sigA = frame.waterAbsorption + surfMed.absorb * sandK;
		// (bubble plumes are shallow and patchy: a moderate scatterer, milky turquoise rather than a glow)
		let sigS = frame.waterScattering + surfMed.scatter * sandK + aer * 1.6;`:`		let sigA = frame.waterAbsorption;
		let sigS = frame.waterScattering + aer * 1.6;`}
		let sigT = sigA + sigS;

		// refracted sun direction
		let Ls = - refract( - L, vec3f( 0.0, 1.0, 0.0 ), 1.0 / ${Y} ); // toward the sun from underwater
		let muS = max( Ls.y, 0.1 );
		let muV = max( - Tv.y, 0.15 );

		let Tview = exp( - sigT * pathLen );

		// in-scattered light along the view ray (single scattering sun + ambient), analytic
		// light at depth z: E0 * exp(-sigT * z / mu). Along the view ray z = s * muV.
		let sunIn = sunLight * ( 1.0 - fresnelDielectric( max( L.y, 0.02 ), ${Y} ) );
		let kSun = sigT * ( 1.0 + muV / muS );
		let kAmb = sigT * ( 1.0 + muV / 0.75 );
		let cosPh = dot( Tv, Ls );
		let phase = waterPhaseHG( cosPh, 0.86 ) * 0.7 + ${(.3/(4*Math.PI)).toFixed(8)};
		let bb = sigS * mix( mat.backscatter, 0.06, sat( aer * 2.0 ) );
		// multiple-scattering boosted backscatter (Gordon R = 0.33 bb/(a+bb))
		let albedoMS = bb * ( 0.33 * 4.0 ) / ( sigA + bb );
		let inSun = sunIn * ( sigS * phase + albedoMS * sigT * INV_PI ) * ( 1.0 - exp( - kSun * pathLen ) ) / kSun;
		let inAmb = frame.skyIrradiance * ( sigS * 0.25 + albedoMS * sigT ) * ( 1.0 - exp( - kAmb * pathLen ) ) / kAmb;

		// crest translucency (sun shining through thin wave tips)
		let vH = normalize( vec2f( V.x, V.z ) );
		let lH = normalize( vec2f( L.x, L.z ) + 1e-5 );
		// (light entering the top and back of a thin crest scatters out of the face over a broad lobe:
		// side-lit waves glow green too, not only when looking straight into the sun)
		let back = pow( sat( dot( vH, - lH ) * 0.6 + 0.4 ), 2.5 );
		let crest = sat( vHeight * 0.9 + 0.1 ) * ( sat( ( 1.0 - N.y ) * 4.0 ) + 0.25 );
		let sssCol = vec3f( 0.12, 0.55, 0.45 ) * 0.06;
		let sss = sunLight * sssCol * back * crest * mat.sss * smoothstep( 0.0, 0.25, L.y );

		// the bead of the meniscus shades the sand right under it
		let transmitted = sceneCol * Tview * ( 1.0 - 0.3 * lipW ) + inSun + inAmb + sss;

		// ---- foam
		// foam: bright diffuse scatterer (albedo ~0.85), wrapped sun + sky irradiance (skyIrradiance = E/PI)
${r?`		let foamLit = surfFoamLight( surf.foamInfo, N, L, V, sunLight, pos );`:`		let foamLit = ( sunLight * ( max( dot( N, L ), 0.0 ) * 0.75 + 0.25 ) * INV_PI + frame.skyIrradiance * 0.95 ) * 0.85;`}
		let foamCol = foamLit * mat.foamIntensity;

		// a thin bright rim just behind the edge: the rounded bead catches the sky
		let rim = smoothstep( 0.0, 0.025, frontD ) * smoothstep( 0.1, 0.035, frontD ) * uprush;
		let water = mix( transmitted, reflCol, F ) + sunSpec + skyRefl * ( 0.22 * rim );
		let shaded = mix( water, foamCol + sunSpec * 0.05, sat( foam ) );
		// fade into the sand right at the leading edge (anti-aliased by the film thickness)
		let edgeAA = smoothstep( 0.0, max( fwidth( thickness ) * 1.5, 0.004 ), thickness );
		// contact shadow: the sand just ahead of the advancing edge is darkened (the bead's
		// shadow and the wetting front), fading within ~15 cm
		outCol = shaded;
		if ( edgeAA < 1.0 ) {
			let contact = smoothstep( -0.16, -0.005, frontD ) * ( 1.0 - edgeAA ) * uprush;
			let sandC = textureSampleLevel( waterSceneColor, smpLinearClamp, screenUV, 0.0 ).rgb * ( 1.0 - 0.3 * contact );
			outCol = mix( sandC, shaded, edgeAA );
		}

	} else {

		// ================= BELOW WATER (looking up at the surface) =================
		let N = Nview;
		let NdV = max( dot( N, V ), 1e-4 );
		// from water (n=1.333) into air: eta = 1/1.333
		let F = fresnelDielectric( NdV, ${(1/Y).toFixed(8)} );
		let Tt = refract( - V, N, ${Y} );
		let tValid = dot( Tt, Tt ) > 0.5;
		let Td = normalize( select( vec3f( 0.0, 1.0, 0.0 ), Tt, tValid ) );
		// sky through Snell's window; the sun disk is bounded so grazing refractions of it far
		// away cannot bloom through the fog
		let skyT = min( skyRadianceWithClouds( Td, true ), vec3f( 60.0 ) );

		// total internal reflection mirrors the lit water body below: the radiance of an
		// infinitely long view ray through the medium in the reflected direction
		let sigA = frame.waterAbsorption; let sigS = frame.waterScattering; let sigT = sigA + sigS;
		let bb = sigS * mat.backscatter;
		let albedoMS = bb * ( 0.33 * 4.0 ) / ( sigA + bb );
		let Rr = reflect( - V, N );
		let LsU = - refract( - L, vec3f( 0.0, 1.0, 0.0 ), 1.0 / ${Y} );
		let muU = max( LsU.y, 0.15 );
		let phR = waterPhaseHG( dot( Rr, LsU ), 0.86 ) * 0.7 + ${(.3/(4*Math.PI)).toFixed(8)};
		let kS = sigT * ( 1.0 - min( Rr.y, 0.0 ) / muU );
		let kA = sigT * ( 1.0 - min( Rr.y, 0.0 ) / 0.8 );
		let eSunU = sunLight * ( 1.0 - fresnelDielectric( max( L.y, 0.02 ), ${Y} ) );
		let deepCol = eSunU * ( sigS * phR + albedoMS * sigT * INV_PI ) / kS
			+ frame.skyIrradiance * PI * ( sigS * ( 1.0 / ( 4.0 * PI ) ) + albedoMS * sigT * INV_PI ) / kA;

		// objects above the water seen through Snell's window (from the viewport)
		let sceneDepthC = _waterSceneDepthAt( screenUV );
		let sceneZ = - viewDepth( sceneDepthC );
		let hasObj = posV.z - sceneZ > 0.0 && sceneZ > - frame.far * 0.9;
		let objCol = textureSampleLevel( waterSceneColor, smpLinearClamp, screenUV, 0.0 ).rgb;
		let transmittedU = select( skyT, objCol, hasObj );

		let foamUnder = ( frame.skyIrradiance + sunLight * 0.5 ) * 0.25;
		outCol = mix( transmittedU * ( 1.0 - F ) + deepCol * F, foamUnder, sat( foam ) * 0.7 );

	}

	// debug views: 1 = back faces red, 2 = normals, 3 = foam, 7 = the seabed seen through, 12 = its source
	let dbg = mat.debugMode;
	var res = min( outCol, vec3f( 16000.0 ) );
	if ( dbg == 1 ) {
		res = select( vec3f( 50.0, 0.0, 0.0 ), res, in.front );
	} else if ( dbg == 2 ) {
		res = Nview * 0.5 + 0.5;
	} else if ( dbg == 3 ) {
		res = vec3f( foam );
	} else if ( dbg == 4 ) {
		let nanN = Nup.x != Nup.x || Nup.y != Nup.y || Nup.z != Nup.z;
		let nanL = lagXZ.x != lagXZ.x || lagXZ.y != lagXZ.y;
		let big = length( surf.slopes ) > 4.0;
		res = vec3f( select( 0.0, 1.0, nanN ), select( 0.0, 1.0, nanL ), select( 0.0, 1.0, big ) ) + 0.05;
	} else if ( dbg == 10 ) {
		res = vec3f( ssrW );
	} else if ( dbg == 6 ) {
		res = vec3f( dbgPath * 0.02, 0.0, 0.0 );
	} else if ( dbg == 9 ) {
		let sceneDepthC = _waterSceneDepthAt( screenUV );
		let dz = - viewDepth( sceneDepthC );
		res = vec3f( sceneDepthC * 100.0, - dz * 0.02, - posV.z * 0.02 );
	} else if ( dbg == 8 ) {
		res = vec3f( 0.0, vDepth * 0.02, 0.0 );
	} else if ( dbg == 7 ) {
		res = dbgScene;
	} else if ( dbg == 13 ) {
		res = dbgRefr;
	} else if ( dbg == 12 ) {
		// green: the refraction image, red: the opaque copy (nothing below the water there in the image)
		res = dbgSrc;
	} else if ( dbg == 11 ) {
		// surf foam sources: whitewater of the breaking wave (r), foam carried by the shore sim (g), clear plunging face (b)
		res = vec3f( in.vs.vShoreFoam, simState.x, in.vs.vSurfMask.x );
	} else if ( dbg == 5 ) {
		res = vec3f( fract( lagXZ.x * 0.1 ), fract( vHeight ), fract( lagXZ.y * 0.1 ) );
	}
	r.color = vec4f( res, 1.0 );
	// camera velocity for TAA (default: static), plus the water mask (SceneRenderer) for the
	// underwater pass: whether the visible surface is seen from below
	r.mask = vec4f( seenFromBelow, 1.0, 0.0, 1.0 );
`}},Ut=Ft,Wt=e=>e.toFixed(6),Gt=`
// a refracted sample is usable when it lies this far behind the water surface (view depth, m): objects in
// front of it (the hull you stand in, pier piles) are rejected
const WATER_BEHIND: f32 = 0.05;
// screen NDC -> uv in the refraction image, which extends past the screen (RefractionPass guard band)
fn _waterRefrUV( ndc: vec2f ) -> vec2f {
	let n = ( ndc - vec2f( ${Wt(Ut.cx)}, ${Wt(Ut.cy)} ) ) / vec2f( ${Wt(Ut.sx)}, ${Wt(Ut.sy)} );
	return clamp( vec2f( n.x * 0.5 + 0.5, 0.5 - n.y * 0.5 ), vec2f( 0.0005 ), vec2f( 0.9995 ) );
}
fn _waterDGGX( NdH: f32, a2: f32 ) -> f32 {
	let d = NdH * NdH * ( a2 - 1.0 ) + 1.0;
	return a2 / ( d * d * PI );
}
fn _waterVSmithGGX( NdL: f32, NdV: f32, a2: f32 ) -> f32 {
	let gv = NdL * sqrt( NdV * NdV * ( 1.0 - a2 ) + a2 );
	let gl = NdV * sqrt( NdL * NdL * ( 1.0 - a2 ) + a2 );
	return 0.5 / max( gv + gl, 1e-5 );
}
// depth via exact texel loads (float depth textures + filtering samplers are unreliable)
fn _waterSceneDepthAt( uv: vec2f ) -> f32 {
	let size = vec2f( textureDimensions( waterSceneDepth ) );
	let p = vec2i( clamp( uv, vec2f( 0.0 ), vec2f( 0.9999 ) ) * size );
	return textureLoad( waterSceneDepth, p, 0 ).x;
}
// linear view Z of the opaque scene for the reflection march (half float copy: the march is
// bandwidth bound and its thickness tests allow centimetres)
fn _waterSceneZAt( uv: vec2f ) -> f32 {
#if WATER_DEPTH_HALF
	let size = vec2f( textureDimensions( waterSceneDepthHalf ) );
	return - viewDepth( textureLoad( waterSceneDepthHalf, vec2i( clamp( uv, vec2f( 0.0 ), vec2f( 0.9999 ) ) * size ), 0 ).x );
#else
	return - viewDepth( _waterSceneDepthAt( uv ) );
#endif
}
fn _waterProject( p: vec3f ) -> vec2f {
	let clip = frame.proj * vec4f( p, 1.0 );
	let ndc = clip.xy / max( clip.w, 1e-4 );
	return vec2f( ndc.x * 0.5 + 0.5, ndc.y * -0.5 + 0.5 );
}

// --------------------------------------------------------------- screen-space reflection
// March the reflected ray through the opaque depth copy (view space, geometric steps, then a
// short bisection). Returns ( color, weight ): weight fades at screen edges, for rays heading
// back toward the camera and at the end of the search range.
// y0, ry: world height of the start and the ray's rise per metre. A hit beyond 260 m, or below the
// water on a descending ray, is weighted 0, so the march stops once the last miss is there.
fn _waterSSR( posV: vec3f, Rv: vec3f, y0: f32, ry: f32 ) -> vec4f {
	var hit = false;
	// steps grow with the distance: far away the first ones would all land in the same pixel
	let stepScale = max( - posV.z / 60.0, 1.0 );
	var t = 0.15 * stepScale;
	var dt = 0.25 * stepScale;
	var prevT = 0.0;
	for ( var i = 0; i < 11; i++ ) {
		prevT = t;
		if ( prevT >= 260.0 || ( ry <= 0.0 && y0 + ry * prevT < frame.seaLevel - 0.2 ) ) { break; }
		t += dt;
		dt *= 1.7;
		let p = posV + Rv * t;
		let uv = _waterProject( p );
		if ( uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 || p.z > -0.1 ) { break; }
		let sz = _waterSceneZAt( uv );
		// behind the visible surface, within a thickness covering the last step
		if ( p.z < sz && sz - p.z < max( dt * 1.3, max( t * 0.08, 0.3 ) ) ) {
			hit = true;
			break;
		}
	}

	var color = vec3f( 0.0 );
	var weight = 0.0;
	if ( hit ) {
		// refine between the last miss and the hit
		var a = prevT; var b = t;
		for ( var k = 0; k < 3; k++ ) {
			let m = ( a + b ) * 0.5;
			let p = posV + Rv * m;
			let behind = p.z < _waterSceneZAt( _waterProject( p ) );
			b = select( b, m, behind );
			a = select( m, a, behind );
		}
		let hitT = b;
		let hitV = posV + Rv * b;
		let uv = _waterProject( hitV );
		// after refining, the ray must really touch the surface there (a ray that only passed far
		// behind a thin or distant object is a false hit)
		let gap = abs( _waterSceneZAt( uv ) - hitV.z );
		let touch = smoothstep( max( b * 0.04, 0.4 ), max( b * 0.02, 0.2 ), gap );
		// anything under the surface (seabed seen through the water, submerged hull) is not
		// visible to a reflected ray: those rays run into the next wave instead
		let hitY = ( frame.invView * vec4f( hitV, 1.0 ) ).y;
		color = textureSampleLevel( waterSceneColor, smpLinearClamp, uv, 0.0 ).rgb;
		let edge = smoothstep( 0.0, 0.06, uv.x ) * smoothstep( 1.0, 0.94, uv.x ) * smoothstep( 0.0, 0.06, uv.y ) * smoothstep( 1.0, 0.94, uv.y );
		let facing = smoothstep( 0.5, 0.1, Rv.z ); // rays toward the camera leave the screen
		weight = edge * facing * touch * smoothstep( 260.0, 120.0, hitT ) * smoothstep( frame.seaLevel - 0.15, frame.seaLevel + 0.35, hitY );
	}
	return vec4f( color, weight );
}
`,Kt=new j({name:`waterHelpers`,deps:[t],code:Gt});function qt(t,n=1024){let r=new e({label:`foamPattern`,width:n,height:n,format:`rgba16float`,mips:!0,usage:[`sample`,`storage`,`copyDst`],sampler:`anisoRepeat`}),i=(e,t,n)=>{let r=``,i=.5,a=0;for(let o=0;o<n;o++)r+=`${r?` + `:``}vnoise( ${e}, ${(t*2**o).toFixed(1)} ) * ${i}`,a+=i,i*=.5;return`( ( ${r} ) / ${a} )`};return new A({label:`Foam Pattern`,bindings:{foamOut:{storageTexture:r,access:`write`,view:{dimension:`2d`,baseMipLevel:0,mipLevelCount:1}}},workgroupSize:[8,8,1],code:`
fn hash2( p: vec2f ) -> vec2f { return fract( sin( vec2f( dot( p, vec2f( 127.1, 311.7 ) ), dot( p, vec2f( 269.5, 183.3 ) ) ) ) * 43758.5453 ); }
// GLSL-style mod (TSL .mod): x - y * floor( x / y )
fn fmod2( x: vec2f, y: f32 ) -> vec2f { return x - y * floor( x / y ); }

// periodic worley F1 with jittered cell sizes
fn worley( uv: vec2f, cells: f32 ) -> f32 {
	let p = uv * cells;
	let ip = floor( p );
	let fp = fract( p );
	var f1 = 8.0;
	for ( var j = -1; j <= 1; j++ ) {
		for ( var i = -1; i <= 1; i++ ) {
			let o = vec2f( f32( i ), f32( j ) );
			let cell = fmod2( ip + o, cells );
			let h = hash2( cell );
			let d = length( o + h - fp );
			f1 = min( f1, d );
		}
	}
	return f1;
}

fn vnoise( uv: vec2f, cells: f32 ) -> f32 {
	let p = uv * cells;
	let i = floor( p );
	let f = fract( p );
	let u = f * f * ( 3.0 - f * 2.0 );
	let a = hash2( fmod2( i, cells ) ).x;
	let b = hash2( fmod2( i + vec2f( 1.0, 0.0 ), cells ) ).x;
	let c = hash2( fmod2( i + vec2f( 0.0, 1.0 ), cells ) ).x;
	let d = hash2( fmod2( i + vec2f( 1.0, 1.0 ), cells ) ).x;
	return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}

@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let px = gid.xy;
	let uv = ( vec2f( px ) + 0.5 ) / ${n}.0;

	// domain warp (organic, flowing shapes)
	let w1 = ( vec2f( ${i(`uv`,3,4)}, ${i(`( uv + 0.43 )`,3,4)} ) - 0.5 ) * 0.14;
	let wuv = uv + w1;

	// density: ragged rafts
	let dens = ${i(`wuv`,4,6)};

	// holes of many sizes punched through the mat (worley, radius varied by noise)
	let holeA = smoothstep( 0.28, 0.12, worley( wuv, 7.0 ) + ( ${i(`uv`,16,3)} - 0.5 ) * 0.25 );
	let holeB = smoothstep( 0.30, 0.16, worley( wuv + 0.17, 19.0 ) + ( ${i(`uv`,32,2)} - 0.5 ) * 0.3 );
	let holeC = smoothstep( 0.32, 0.18, worley( wuv + 0.61, 47.0 ) );
	let holes = clamp( holeA * 0.9 + holeB * 0.7 + holeC * 0.45, 0.0, 1.0 );

	// fine bubbles: small bright dots
	let bub = smoothstep( 0.24, 0.08, worley( uv + 0.33, 140.0 ) ) * 0.8 + smoothstep( 0.2, 0.05, worley( uv + 0.71, 260.0 ) ) * 0.5;

	// streaks (drawn out by flow)
	let suv = vec2f( uv.x * 1.0, uv.y * 1.0 ) + w1 * 2.0;
	let streak = ${i(`suv`,12,4)};

	let foam = clamp( dens * 1.35 - holes * 0.55 + bub * 0.08, 0.0, 1.0 );
	let mottle = ${i(`uv`,2,3)};

	textureStore( foamOut, px, vec4f( foam, clamp( bub, 0.0, 1.0 ), mottle, streak ) );
}`}).dispatch([n/8,n/8,1]),w(r),r}var Jt=Math.PI*2,Yt=.066,Xt=.4,Zt=.55,Qt=1.2,$t=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`};function en(e,t){return`
fn ${e}( xz: vec2f, depth: f32, groundH: f32 ) -> ShoreSample {
	let ph = shorePhaseAt( xz );
	let sh = ph.sh;
	let exposure = ph.exposure;
	let along = ph.along;
	let dir = ph.dir;
	let Tp = shoreP.period;

	let d = depth;
	let c = sqrt( clamp( d, 0.3, 25.0 ) * SHORE_GRAVITY );
	let lam = c * Tp;

	let s = ph.s;
	let m = floor( s + 0.5 );
	let u = s - m;

	// wave height with smooth hand-over between consecutive waves at the trough
	let A0 = shoreWaveAmp( m, along );
	let An = shoreWaveAmp( m + sign( u ), along );
	let A = mix( A0, An, smoothstep( 0.32, 0.5, abs( u ) ) * 0.5 );
	// the breaking state of the whole wave comes from the depth under its crest
	let dB = shoreBreakDepth( xz, dir, u, lam, d );

	// offshore fade-in (FFT covers deep water) and fade on land (the swash sheet takes over there)
	let env = smoothstep( 26.0, 13.0, d ) * smoothstep( -0.25, 0.05, d ) * sat( exposure * 1.4 ) * shoreP.enabled;

	// finite difference along the propagation direction for the normal
	let e = 0.15;
	var face = 0.0;
	var roller = 0.0;
${t===`world`?`	let r = shoreWorld( u, A, dB, lam, env );
	let s0 = vec4f( r.z, r.y, r.x, r.w );`:t===`normal`?`	let pair = shoreShapePair( u, - e / lam, A, dB, lam );
	let s0 = pair.s0;
	let s1 = pair.s1;
	face = s1.z * env;
	roller = s1.w * env;`:`	let s0 = shoreShape( u, A, dB, lam );`}

	var disp = vec3f( dir.x * s0.x, s0.y, dir.y * s0.x ) * env;

	var nShore = vec3f( 0.0, 1.0, 0.0 );
${t===`normal`?`	{
		let dX = e + ( s1.x - s0.x ) * env;
		let dY = ( s1.y - s0.y ) * env;
		let tAlong = vec3f( dir.x * dX, dY, dir.y * dX );
		let tAcross = vec3f( - dir.y, 0.0, dir.x );
		// epsilon: never a zero vector; never facing down (the mesh doesn't overhang, the lip sheet does)
		let n = normalize( cross( tAcross, tAlong ) + vec3f( 0.0, 1e-4, 0.0 ) );

		// the whitewater roller is not a smooth tube: lumps of foam tumble along its front and over
		// its top (relief of a few decimetres, with its slope in the normal). Noise, not a sum of sines:
		// regular bumps along the crest read as a row of identical puffs. Bigger, fewer lumps in some
		// stretches, a lower, smoother churn in others (different for every wave).
		let sx = u * lam; // rest position along the wave direction (m, seaward)
		let t = frame.time;
		let mW = floor( ph.s + 0.5 );
		// (the lumps only exist on the roller: amp is 0 elsewhere)
		if ( roller != 0.0 ) {
		let lumpy = sat( perlin2( vec2f( along * 0.045, mW * 3.7 ) ) * 1.2 + 0.55 );
		let amp = roller * mix( 0.25, 0.7, lumpy );
		let q1 = vec2f( along * 0.28, sx * 0.7 - t * 0.8 );
		let q2 = vec2f( along * 0.8 + 11.3, sx * 1.6 - t * 1.5 );
		let eL = 0.25;
		let L0 = perlin2( q1 ) * 0.7 + perlin2( q2 ) * 0.3;
		let La = perlin2( q1 + vec2f( eL * 0.28, 0.0 ) ) * 0.7 + perlin2( q2 + vec2f( eL * 0.8, 0.0 ) ) * 0.3;
		let Ls = perlin2( q1 + vec2f( 0.0, eL * 0.7 ) ) * 0.7 + perlin2( q2 + vec2f( 0.0, eL * 1.6 ) ) * 0.3;
		// lumps stand up from the roller (rounded caps, flatter troughs between them)
		let lump = max( L0 * 1.5 + 0.2, -0.3 );
		disp.y += lump * amp;
		let dAlong = select( 0.0, ( La - L0 ) / eL * 1.5, L0 * 1.5 + 0.2 > -0.3 );
		let dSx = select( 0.0, ( Ls - L0 ) / eL * 1.5, L0 * 1.5 + 0.2 > -0.3 );
		let dShore = - dSx; // d/d(shoreward) = - d/dsx
		let g = ( vec2f( - dir.y, dir.x ) * dAlong + dir * dShore ) * amp * n.y;
		nShore = normalize( vec3f( n.x - g.x, max( n.y, 0.04 ), n.z - g.y ) );
		} else {
			nShore = normalize( vec3f( n.x, max( n.y, 0.04 ), n.z ) );
		}
	}`:``}

	// ---- swash: run-up of the most recent wave on the sand
	let swr = shoreSwashRunup( sh, along, groundH );
	let front = swr.Rt - swr.inland; // signed distance to the leading edge (m), > 0 under the sheet
	let covered = front > 0.0;
	// leading edge velocity along the slope (m/s), positive = uphill
	let dRdt = select( pow( max( swr.sb, 1e-3 ), 0.6 ) * ( - 1.6 / SHORE_SWASH_DOWN ), pow( 1.0 - swr.su, 0.5 ) * ( 1.5 / SHORE_SWASH_UP ), swr.isUp ) * swr.RhMax / Tp;
	// thin sheet (a few cm, thickening behind the leading edge). The mesh sheet overshoots the
	// leading edge a little; the water shader cuts it exactly on the front (swashClip), so the edge
	// doesn't follow the mesh triangles.
	let fm = front + SHORE_SWASH_OVERSHOOT;
	let thick = clamp( min( fm * 0.3, max( fm - 0.1, 0.0 ) * ( SHORE_BEACH_SLOPE * 0.22 ) + 0.03 ), -0.1, 0.12 );
	let swashLevel = groundH + thick;
	// bubbly foam line riding the leading edge all the way up (left behind as the swash mark)
	let uprush = smoothstep( 0.46, 0.32, swr.tau );
	let edge = smoothstep( 0.8, 0.0, front ) * smoothstep( -0.05, 0.05, front ) * uprush * smoothstep( 0.0, 1.0, swr.Rt );
	let swashFoam = edge * 0.9;

	// ---- depth-averaged water velocity (along dir), for foam advection
	// waves / bores: shallow-water particle velocity c * eta / h; swash sheet: the tip moves at
	// dR/dt, slower toward the shoreline during uprush, faster there while it drains
	let eta = disp.y;
	let uWave = clamp( c * eta / ( max( d, 0.0 ) + max( eta, d * -0.8 ) + 0.15 ), -2.5, 4.0 );
	let rel = sat( swr.inland / max( swr.Rt, 0.5 ) );
	let uSwash = dRdt * select( ( 1.0 - rel ) * 0.6 + 0.9, clamp( ( swr.inland + 3.0 ) / ( swr.Rt + 3.0 ), 0.15, 1.0 ), swr.isUp );
	let wSwash = smoothstep( 0.3, 0.05, d );
	let uFlow = mix( uWave, uSwash, wSwash ) * select( 0.0, 1.0, covered || d > 0.02 );

	var o: ShoreSample;
	// the churn of a bore is uneven along the crest: dense in some stretches, torn into patches and
	// lace in others (different for every wave, drifting slowly along it)
	var wwPatch = 0.0;
	if ( s0.z * env != 0.0 ) { wwPatch = smoothstep( -0.5, 0.45, perlin2( vec2f( along * 0.06 + frame.time * 0.05, m * 2.9 + 0.4 ) ) ); }
	o.disp = disp; o.nShore = nShore; o.env = env; o.foam = s0.z * env * mix( 0.3, 1.0, wwPatch ); o.breaking = s0.w; o.u = u; o.dir = dir;
	o.exposure = exposure; o.swashLevel = swashLevel; o.swashCovered = select( 0.0, 1.0, covered ); o.thick = thick;
	o.swashFoam = swashFoam; o.runup = swr.Rt; o.inland = swr.inland; o.dRdt = dRdt; o.tau = swr.tau;
	o.flow = dir * uFlow; o.flowSpeed = uFlow; o.face = face; o.roller = roller;
	return o;
}
`}var tn=class{constructor(r){this.terrain=r,this.uniforms=new n(`ShoreParams`,{period:[`f32`,9],amplitude:[`f32`,.34],variation:[`f32`,.55],gamma:[`f32`,.78],breakSpan:[`f32`,.13],curl:[`f32`,1],runup:[`f32`,1],enabled:[`f32`,1],turbidity:[`f32`,.16],dirMin:[`vec2f`,new h],dirSize:[`f32`,1],dirOn:[`f32`,0]});let i=this.uniforms.fields;this.period=i.period,this.amplitude=i.amplitude,this.variation=i.variation,this.gamma=i.gamma,this.breakSpan=i.breakSpan,this.curl=i.curl,this.runup=i.runup,this.enabled=i.enabled,this.turbidity=i.turbidity,this.dirMin=i.dirMin,this.dirSize=i.dirSize,this.time=_.time,this.dirTexture=null,this._dirPlaceholder=new e({label:`shoreDirPlaceholder`,width:1,height:1,format:`rgba32float`,data:new Float32Array([1,0,0,1])}),this.module=new j({name:`shore`,deps:[t,r&&r.module],uniforms:this.uniforms,uniformName:`shoreP`,bindings:{shoreDirTex:{texture:()=>this.dirTexture||this._dirPlaceholder}},code:this._code()})}_code(){return`
const SHORE_GRAVITY: f32 = ${$t(d)};
const SHORE_TAU: f32 = ${$t(Jt)};
const SHORE_BEACH_SLOPE: f32 = ${$t(Yt)};
const SHORE_SWASH_UP: f32 = ${$t(Xt)};
const SHORE_SWASH_DOWN: f32 = ${$t(Zt)};
const SHORE_SWASH_OVERSHOOT: f32 = ${$t(Qt)};

struct ShoreSample {
	disp: vec3f,
	nShore: vec3f,
	env: f32,
	foam: f32,
	breaking: f32,
	u: f32,
	dir: vec2f,
	exposure: f32,
	swashLevel: f32,
	swashCovered: f32,
	thick: f32,
	swashFoam: f32,
	runup: f32,
	inland: f32,
	dRdt: f32,
	tau: f32,
	flow: vec2f,
	flowSpeed: f32,
	face: f32,
	roller: f32,
};

struct ShoreMedium { scatter: vec3f, absorb: vec3f };

struct ShorePhase { sh: vec4f, T: f32, dir: vec2f, exposure: f32, along: f32, s: f32 };

struct ShoreBreak {
	db: f32, b: f32, Ash: f32, p: f32, meanP: f32, crestPeak: f32, yc: f32, yt: f32,
	H: f32, wBore: f32, Xi: f32, Hb: f32, ycB: f32, ytB: f32, Xc: f32, Wt: f32,
};

struct ShoreProfile { x: f32, y: f32, b: f32, foam: f32, face: f32, roller: f32 };

struct ShorePair { s0: vec4f, s1: vec4f };

struct ShoreRunup { tau: f32, Rt: f32, inland: f32, RhMax: f32, su: f32, sb: f32, isUp: bool };

fn shoreHash1( x: f32 ) -> f32 { return fract( sin( x * 127.1 + 311.7 ) * 43758.5453 ); }

// Bathymetry along the beach that the travel-time field doesn't resolve: a bar with rip channels
// cut through it every ~100 m (irregular spacing and width). Over the bar the waves are bigger and
// break first and farther out (the peaks); in the channels they are much smaller and roll through
// unbroken almost to the shorebreak, so a set never closes out along the whole beach at once.
// Returns 1 over the bar, less in a channel; rip (0..1) is the channel mask.
struct ShoreBar { k: f32, rip: f32 };
fn shoreBar( along: f32 ) -> ShoreBar {
	let w = sin( along * 0.021 + 1.9 ) * 1.4 + sin( along * 0.009 + 0.3 ) * 0.9;
	let r = sin( along * 0.059 + w );
	let width = 0.8 + sin( along * 0.017 + 4.1 ) * 0.08; // channels of different width
	let rip = smoothstep( width, 0.985, r );
	// the bar itself is uneven: broad peaks and lower shoulders
	let bar = 0.9 + ( sin( along * 0.031 + 7.3 ) * 0.6 + sin( along * 0.083 + 1.1 ) * 0.4 ) * 0.14;
	return ShoreBar( bar * ( 1.0 - rip * 0.58 ), rip );
}

// along-shore phase wobble (in periods): crests bend over the uneven bottom (and run ahead in the
// deeper rip channels, where the waves travel faster)
fn shoreWobble( along: f32 ) -> f32 {
	return sin( along * 0.029 + 0.7 ) * 0.07 + sin( along * 0.083 + 2.1 ) * 0.035
		+ sin( along * 0.19 + 0.4 ) * 0.022 + sin( along * 0.37 + 2.6 ) * 0.011
		+ shoreBar( along ).rip * 0.045;
}

// ------------------------------------------------------------ per-wave height

fn shoreWaveAmp( m: f32, along: f32 ) -> f32 {
	// sets: groups of ~7 waves with larger ones in the middle, plus per-wave randomness
	let waveSet = abs( sin( m * ${$t(Math.PI/7)} ) ) * 0.6 + 0.55;
	let rnd = ( shoreHash1( m ) - 0.5 ) * 2.0;
	// along-shore variation so waves peel instead of closing out
	// peaks ~40-50 m wide with lower shoulders between them, different for every wave (the warp keeps
	// them from repeating along the beach); each peak breaks first and peels outward from it
	let warp = sin( along * 0.016 + m * 0.9 ) * 1.6;
	let a1 = sin( along * 0.062 + m * 1.7 + warp );
	let a2 = sin( along * 0.13 + m * 4.1 + 1.3 - warp * 0.7 );
	// (plus a shorter ~20 m variation: bores that rise and sag along the crest, more peel sections)
	let a3 = sin( along * 0.29 + m * 2.3 + warp * 0.5 ) * 0.6 + sin( along * 0.47 + m * 5.9 + 0.8 ) * 0.4;
	let alongV = a1 * 0.6 + a2 * 0.4 + a3 * 0.28;
	return max( shoreP.amplitude * waveSet * ( 1.0 + rnd * shoreP.variation * 0.5 + alongV * shoreP.variation * 0.7 ) * shoreBar( along ).k, 0.02 );
}

// ------------------------------------------------------------ cross-section shape

fn shoreBreakParams( A: f32, d: f32 ) -> ShoreBreak {
	var P: ShoreBreak;
	// break depth for this wave (Green's law shoaling, H = gamma d)
	P.db = pow( A * 3.556 / shoreP.gamma, 0.8 );
	P.b = ( P.db - d ) / ( P.db * shoreP.breakSpan ); // <0 shoaling, 0..1 plunging, >1 bore
	let shoal = pow( 10.0 / clamp( d, 0.35, 10.0 ), 0.25 );
	P.Ash = A * shoal;
	P.p = mix( 1.0, 3.0, smoothstep( -2.5, 0.0, P.b ) );
	P.meanP = 1.0 / sqrt( ( P.p + 0.25 ) * PI );
	P.crestPeak = 1.0 + smoothstep( -1.0, 0.3, P.b ) * 0.22;
	P.yc = P.Ash * 2.0 * ( 1.0 - P.meanP ) * P.crestPeak; // crest height
	P.yt = P.Ash * -2.0 * P.meanP * P.crestPeak; // trough level
	P.H = P.yc - P.yt;
	P.wBore = smoothstep( 0.85, 1.35, P.b );
	P.Xi = P.H * 0.8; // lip throw at impact
	// bore height, limited by the depth and fading out in the last few decimetres
	P.Hb = min( P.H * 0.6, max( d, 0.0 ) * 0.75 ) * ( smoothstep( 0.0, 0.3, d ) * 0.7 + 0.3 );
	P.ycB = mix( P.yc, P.yt * 0.6 + P.Hb, P.wBore ); // crest / roller top
	P.ytB = mix( P.yt, P.yt * 0.6, P.wBore ); // trough
	// the collapsing crest moves to where the lip landed (no shift once the bore has run out of height)
	P.Xc = mix( 0.0, P.Xi - P.Hb * 0.55, P.wBore ) * smoothstep( 0.03, 0.3, P.Hb );
	// horizontal extent of the face: concave tube face while plunging, short convex roller front on the bore
	P.Wt = mix( P.H * mix( 0.25, 0.55, smoothstep( 0.1, 0.9, P.b ) ), P.Hb * 0.6 + 0.08, P.wBore );
	return P;
}

// Whitewater made by the breaking wave at xi (m): the horizontal position relative to the crest's
// rest position, positive shoreward (a parcel's own position, or a fixed world point: the shore
// simulation deposits it where the water actually is, not where the parcel rests).
//  * nothing at all while the lip is in the air: the face and the lip are clear, glassy water
//  * the lip lands in the trough at the plunge point (b ~ 0.9, xi = Xi): whitewater appears there
//    and spreads out from it while the tube collapses behind it
//  * the collapsed tube becomes the roller: whitewater over the front and top of the bore,
//    shedding foam behind it (carried on by ShoreSim)
// whitewater over the face after the plunge: s = 0 at the crest .. 1 at the foot of the face
fn shoreFaceFill( b: f32, s: f32 ) -> f32 {
	// the foot turns white first (where the lip lands), the top of the face last: along a peeling
	// crest the edge of the broken section slants down and forward instead of standing vertical
	let k = ( 1.0 - s ) * 0.45;
	return smoothstep( k + 0.9, k + 1.08, b );
}

fn shoreWhitewater( xi: f32, lam: f32, P: ShoreBreak ) -> f32 {
	let landed = smoothstep( 0.86, 0.99, P.b );
	let spread = sat( ( P.b - 0.9 ) / 0.45 );
	let reach = P.Xi * 0.25 + spread * ( P.Xi * 0.9 + 1.0 ); // radius around the plunge point
	let impact = landed * smoothstep( reach, reach * 0.6, abs( xi - P.Xi ) ) * ( 1.0 - smoothstep( 1.4, 1.9, P.b ) );
	let toe = P.Xc + P.Wt;
	// the collapsing tube turns white from its foot (next to the plunge point) up to the crest
	let faceFill = shoreFaceFill( P.b, sat( ( xi - P.Xc ) / max( P.Wt, 0.05 ) ) );
	let ahead = exp( ( xi - toe ) * -3.0 ) * P.wBore;
	let behind = exp( ( P.Xc - xi ) / lam * -16.0 ) * P.wBore;
	let roller = select( select( max( faceFill, P.wBore ), behind, xi < P.Xc ), ahead, xi > toe );
	return sat( max( impact, roller ) );
}

// the cross-section for break parameters P (see shoreBreakParams)
// u: local phase in [-0.5, 0.5], crest at 0, u < 0 in front (shoreward) of the crest
// Returns x: shoreward displacement, y: height above mean, b: breaking progress (+ foam, face, roller withFoam)
fn shoreProfile( u: f32, lam: f32, P: ShoreBreak, withFoam: bool ) -> ShoreProfile {
	// --- shoaling: peaked (cnoidal-like) crest, the front compressed by a phase skew
	let skew = smoothstep( -3.0, 0.0, P.b ) * 0.55;
	let phi = u - skew * ( 1.0 - cos( u * SHORE_TAU ) ) / SHORE_TAU;
	let c = max( ( cos( phi * SHORE_TAU ) + 1.0 ) * 0.5, 0.0 ); // pow() of a rounding-negative base is NaN
	let yPre = P.Ash * 2.0 * ( pow( c, P.p ) - P.meanP ) * P.crestPeak;
	let Q = smoothstep( -3.0, 0.0, P.b ) * 0.25 + 0.1;
	let xPre = sin( u * SHORE_TAU ) * P.Ash * Q;

	// --- plunging / bore profile. Front: the upper uf of the phase is an elliptic arc from the
	// crest down to the trough (concave tube face -> convex roller front), the rest of the
	// front is trough, stretched to meet the next wave. Back: the shoaling back, decaying
	// exponentially behind the bore.
	let uf = 0.09;
	let inFace = u > - uf;
	let th = clamp( - u / uf, 0.0, 1.0 ) * ${$t(Math.PI/2)};
	let fx = mix( 1.0 - cos( th ), sin( th ), P.wBore );
	let fy = mix( 1.0 - sin( th ), cos( th ), P.wBore );
	let sTr = clamp( ( - u - uf ) / ( 0.5 - uf ), 0.0, 1.0 );
	let ul = u * lam;
	let xFront = select( mix( P.Xc + P.Wt, lam * 0.5, sTr ), P.Xc + P.Wt * fx, inFace ) + ul;
	let yFront = select( P.ytB, P.ytB + ( P.ycB - P.ytB ) * fy, inFace );
	let cb = pow( max( ( cos( u * ( SHORE_TAU * 0.85 ) ) + 1.0 ) * 0.5, 0.0 ), P.p );
	let yBack = P.ytB + ( P.ycB - P.ytB ) * mix( cb, exp( u * -7.0 ), P.wBore );
	let xBack = P.Xc * exp( u * -6.0 ) * smoothstep( 0.5, 0.35, u ) + xPre * ( 1.0 - P.wBore );
	let front = u < 0.0;
	let wC = smoothstep( -0.35, 0.25, P.b ) * shoreP.curl;
	var r: ShoreProfile;
	r.x = mix( xPre, select( xBack, xFront, front ), wC );
	r.y = mix( yPre, select( yBack, yFront, front ), wC );
	r.b = P.b;
	if ( withFoam ) {
		// --- whitewater (a function of where the parcel is now, see shoreWhitewater) and, per parcel, the
		// clear face of the plunging wave and the relief of the roller
		r.foam = shoreWhitewater( r.x - u * lam, lam, P );
		let onFace = front && inFace;
		let faceFill = shoreFaceFill( P.b, fx );
		// the clear, concave face of a plunging wave (WaterSurface keeps the foam carried by the water off it)
		r.face = select( 0.0, 1.0, onFace ) * smoothstep( -0.4, 0.0, P.b ) * ( 1.0 - faceFill );
		// turbulent relief of the whitewater roller (m): its front and the top it tumbles over
		r.roller = select( exp( u * -25.0 ), select( 0.0, 1.0, inFace ), front ) * P.wBore * P.Hb * wC;
	}
	return r;
}

// ( x, y, foam, b )
fn shoreShape( u: f32, A: f32, d: f32, lam: f32 ) -> vec4f {
	let s = shoreProfile( u, lam, shoreBreakParams( A, d ), true );
	return vec4f( s.x, s.y, s.foam, s.b );
}

// the cross-section at u and at u + du (for the surface normal) in one call:
// ( x0, y0, foam, b ), ( x1, y1, face, roller )
fn shoreShapePair( u: f32, du: f32, A: f32, d: f32, lam: f32 ) -> ShorePair {
	let P = shoreBreakParams( A, d );
	let s0 = shoreProfile( u, lam, P, true );
	let s1 = shoreProfile( u + du, lam, P, false );
	return ShorePair( vec4f( s0.x, s0.y, s0.foam, s0.b ), vec4f( s1.x, s1.y, s0.face, s0.roller ) );
}

// the surface at a fixed WORLD point (for the Eulerian shore simulation): whitewater there and
// the water height there (the parcel shown at this point rests ~x up-wave: first-order inverse
// of the horizontal displacement, which is large on a breaking wave)
// ( foam, height, displacement of the parcel resting here, b )
fn shoreWorld( u: f32, A: f32, d: f32, lam: f32, env: f32 ) -> vec4f {
	let P = shoreBreakParams( A, d );
	let s0 = shoreProfile( u, lam, P, false );
	let s1 = shoreProfile( u + s0.x * env / lam, lam, P, false );
	return vec4f( shoreWhitewater( - u * lam, lam, P ), s1.y, s0.x, P.b );
}

// the bore that follows the plunge: roller height Hb, horizontal extent of its front Wt, forward
// shift of the crest Xc (to where the lip landed), bore weight (0 while plunging .. 1)
fn shoreBore( A: f32, d: f32 ) -> vec4f {
	let P = shoreBreakParams( A, d );
	return vec4f( P.Hb, P.Wt, P.Xc, P.wBore );
}

// breaking progress b, wave height H, trough level (relative to mean) and how far the lip is thrown
fn shoreCrest( A: f32, d: f32 ) -> vec4f {
	let P = shoreBreakParams( A, d );
	return vec4f( P.b, P.yc - P.yt, P.ytB, P.Xi );
}

// Depth that sets the breaking state of the wave a parcel belongs to: the depth under that wave's
// crest, not under the parcel. Breaking is a property of the wave: a parcel ahead of the crest is
// in shallower water and would otherwise "break" first (whitewater creeping up the foot of a still
// glassy face). Near the troughs it hands over to the local depth, where the neighbouring wave
// takes over (the profile stays continuous at u = +-0.5). u: local phase, lam: local wavelength.
fn shoreBreakDepth( xz: vec2f, dir: vec2f, u: f32, lam: f32, d: f32 ) -> f32 {
	let pc = xz + dir * ( u * lam );
	let dc = frame.seaLevel - terrainHeightAt( pc );
	return mix( dc, d, smoothstep( 0.3, 0.5, abs( u ) ) );
}

// ------------------------------------------------------------ cheap wave direction lookup

// vec3( dir.x, dir.z, exposure ) from the direction texture (bilinear from 4 loads)
fn shoreDirAt( xz: vec2f ) -> vec3f {
	let res = f32( textureDimensions( shoreDirTex ).x );
	let fp = ( xz - shoreP.dirMin ) / shoreP.dirSize * res - 0.5;
	let fc = clamp( fp, vec2f( 0.0 ), vec2f( res - 1.001 ) );
	let i = vec2i( floor( fc ) );
	let t = fract( fc );
	let a = textureLoad( shoreDirTex, i, 0 );
	let b = textureLoad( shoreDirTex, i + vec2i( 1, 0 ), 0 );
	let c = textureLoad( shoreDirTex, i + vec2i( 0, 1 ), 0 );
	let d = textureLoad( shoreDirTex, i + vec2i( 1, 1 ), 0 );
	return mix( mix( a, b, t.x ), mix( c, d, t.x ), t.y ).xyz;
}

// ------------------------------------------------------------ surf zone water

// Optical properties of the water stirred up by breaking waves: suspended sand and fine bubbles
// scatter light (milky, luminous), fine sediment and dissolved matter absorb blue. Returns the
// extra { scatter, absorb } coefficients (1/m) that make the surf zone turquoise, not ocean-clear.
fn shoreSurfMedium( xz: vec2f, depth: f32 ) -> ShoreMedium {
	var k = 0.0;
	if ( depth < 4.5 && depth > -0.2 ) {
		var expo: f32;
		if ( shoreP.dirOn > 0.5 ) { expo = shoreDirAt( xz ).z; } else { expo = sat( length( terrainShoreSample( xz ).yz ) * 1.4 ); }
		k = smoothstep( 4.5, 1.2, depth ) * smoothstep( -0.2, 0.15, depth ) * expo * shoreP.turbidity * shoreP.enabled;
	}
	return ShoreMedium( vec3f( 0.9, 1.0, 0.85 ) * k, vec3f( 0.1, 0.2, 0.62 ) * k );
}

// ------------------------------------------------------------ evaluation at a point

// Local wave phase data at a (Lagrangian) point: shared by evaluate() and the crest finder.
fn shorePhaseAt( xz: vec2f ) -> ShorePhase {
	let sh = terrainShoreSample( xz );
	let T = sh.x;
	let dirE = vec2f( sh.y, sh.z );
	let exposure = length( dirE );
	let dir = dirE / max( exposure, 1e-4 );
	let along = dot( xz, vec2f( - dir.y, dir.x ) );
	let s = ( frame.time - T ) / shoreP.period + shoreWobble( along );
	return ShorePhase( sh, T, dir, exposure, along, s );
}

// ------------------------------------------------------------ light through thin crests

// Water path (m) along the refracted view ray Tv (unit, inside the water) from the surface point
// with rest position lagXZ until the ray leaves through the other side of the wave, or 1e4 if
// it doesn't within a few metres. The upper part of a steep wave is only a few metres thick
// horizontally: the view ray crosses it and exits into the sky behind, which is what makes
// breaking faces and crests glow turquoise. Marches the analytic cross-section (up to 3 steps).
fn shoreCrestPath( p: vec2f, d: f32, T: vec3f ) -> f32 {
	var out = 1e4;
	if ( d >= 6.0 || shoreP.enabled <= 0.0 ) { return out; } // (before the phase lookup)
	let ph = shorePhaseAt( p );
	let tXi = dot( T.xz, ph.dir ); // shoreward component of the ray
	let env = smoothstep( 26.0, 13.0, d ) * sat( ph.exposure * 1.4 ) * shoreP.enabled;
	// rays heading out through the back of the wave (a view from the beach side), near breakers
	if ( env > 0.05 && tXi < -0.05 && d < 6.0 ) {
		let lam = sqrt( clamp( d, 0.3, 25.0 ) * SHORE_GRAVITY ) * shoreP.period;
		let m = floor( ph.s + 0.5 );
		let u = ph.s - m;
		let A = shoreWaveAmp( m, ph.along );
		let P = shoreBreakParams( A, shoreBreakDepth( p, ph.dir, u, lam, d ) );
		let s0 = shoreProfile( u, lam, P, false );
		let y0 = s0.y * env;
		// only the upper part of steep (nearly breaking) waves is thin enough to see through
		if ( y0 > A * 0.2 && P.b > -1.5 ) {
			let xi0 = - u * lam + s0.x * env;
			let slope = T.y / - tXi; // ray rise per metre of horizontal travel
			var prevGap = 0.0;
			var prevDist = 0.0;
			var off = 1.1;
			for ( var k = 0; k < 3; k++ ) {
				let uk = min( u + off / lam, 0.5 );
				let sk = shoreProfile( uk, lam, P, false );
				let dist = abs( xi0 - ( - uk * lam + sk.x * env ) );
				// ray height above the surface there (> 0: the ray has left the water)
				let gap = y0 + slope * dist - sk.y * env;
				if ( gap > 0.0 ) {
					let fr = - prevGap / max( gap - prevGap, 1e-4 );
					out = mix( prevDist, dist, sat( fr ) ) / - tXi;
					break;
				}
				prevGap = gap;
				prevDist = dist;
				off *= 2.6;
			}
		}
	}
	return out;
}

// ------------------------------------------------------------ swash

// Run-up of the most recent wave at a point on the beach (distances in metres up the beach face).
// The run-up is compared with the height of the sand (converted with the nominal beach slope), so
// the front is exact at the waterline and follows the contours of the sand. sh: terrainShoreSample( xz ).
fn shoreSwashRunup( sh: vec4f, along: f32, groundH: f32 ) -> ShoreRunup {
	let Tp = shoreP.period;
	let exposure = length( vec2f( sh.y, sh.z ) );
	let Ts = sh.w;
	let inland = max( groundH - frame.seaLevel, 0.0 ) / SHORE_BEACH_SLOPE;
	let ss = ( frame.time - Ts ) / Tp + shoreWobble( along );
	let ms = floor( ss );
	let tau = ss - ms; // 0..1 time since that wave's bore reached the shoreline
	let Am = shoreWaveAmp( ms, along );
	// vertical run-up ~ H on this gentle beach, converted to a horizontal excursion
	let RhMax = Am * 2.1 * shoreP.runup * sat( exposure * 1.4 ) / SHORE_BEACH_SLOPE;
	// decelerating uprush, then a backwash that starts slowly and accelerates as the sheet drains
	let su = sat( tau / SHORE_SWASH_UP );
	let sb = sat( ( tau - SHORE_SWASH_UP ) / SHORE_SWASH_DOWN );
	let isUp = tau < SHORE_SWASH_UP;
	let Rh = select( 1.0 - pow( sb, 1.6 ), 1.0 - pow( 1.0 - su, 1.5 ), isUp ) * RhMax - 0.3;
	// the front is lobed, not a straight line: each wave runs up a little differently along the beach
	let lobes = sin( along * 0.61 + ms * 2.3 ) * 0.5 + sin( along * 1.73 + ms * 5.1 ) * 0.3 + sin( along * 4.3 + ms * 1.7 ) * 0.2;
	// the backwash never quite exposes the lower beach face: a film of water always covers the
	// first decimetres past the shoreline, so the sea never meets the sand along mesh triangles
	let Rt = max( Rh + lobes * ( max( Rh, 0.0 ) * 0.07 + 0.35 ), 0.35 ) * shoreP.enabled;
	return ShoreRunup( tau, Rt, inland, RhMax, su, sb, isUp );
}

// Water film thickness clipped at the leading edge of the swash sheet, for the water shader's
// edge fade: min( thickness, distance to the front (m) * 0.08 ). Only evaluated where the film is
// thin, so the sheet ends on the analytic front instead of the mesh triangles at ~no cost.
fn shoreSwashEdge( p: vec2f, t: f32 ) -> vec4f {
	var out = vec4f( t, 1e3, 0.0, 0.0 );
	if ( t < 0.3 ) {
		let g = terrainHeightAt( p );
		if ( g > frame.seaLevel - 0.8 ) {
			let ph = shorePhaseAt( p );
			let r = shoreSwashRunup( ph.sh, ph.along, g );
			let front = r.Rt - r.inland;
			// The lapping region reaches down the beach face past where the sea's edge sits in the trough
			// of the backwash (it stopped at sea level: a strip in between with a straight edge across the
			// draining water), and fades in from there and from 0.3 m of film instead of switching on.
			// The front distance is divided by the weight so the effects at the front recede with it.
			let w = smoothstep( frame.seaLevel - 0.8, frame.seaLevel - 0.4, g ) * smoothstep( 0.3, 0.15, t );
			if ( w > 0.0 ) {
				out = vec4f( mix( t, min( t, front * 0.08 ), w ), front / max( w, 1e-3 ), r.tau, r.Rt * w );
			}
		}
	}
	return out;
}

fn shoreSwashClip( p: vec2f, t: f32 ) -> f32 {
	return shoreSwashEdge( p, t ).x;
}

// ------------------------------------------------------------ evaluate()
// Returns displacement relative to (xz, seaLevel), foam, breaking indicator and the
// swash surface level (absolute height) for this point. shoreEvaluate (withNormal, the water mesh) also
// gives face: 1 on the clear concave face of a plunging wave, roller: relief of the whitewater (m).
// shoreEvaluateWorld: the shore simulation's view (a fixed world point instead of a water parcel): foam and
// height are those of the water shown at xz, the displacement is not meaningful.
${en(`shoreEvaluate`,`normal`)}
${en(`shoreEvaluateNoNormal`,`plain`)}
${en(`shoreEvaluateWorld`,`world`)}
`}buildDirTexture({min:t,size:n,res:r=128}){let i=this.terrain,a=i.shoreField||null,o=a?a.data:i.shoreData||i.shoreTexture?.image?.data||i.shoreTexture?.pendingData,s=a?a.res:i.shoreRes;if(!o||!s)return console.warn(`ShoreWaves.buildDirTexture: no shore field data on the terrain; using terrainShoreSample instead`),null;let c=i.origin,l=i.size,u=new Float32Array(r*r*4);for(let e=0;e<r;e++)for(let i=0;i<r;i++){let a=t.x+(i+.5)/r*n,d=t.y+(e+.5)/r*n,f=Math.min(Math.max((a-c)/l*s-.5,0),s-1.001),p=Math.min(Math.max((d-c)/l*s-.5,0),s-1.001),m=Math.floor(f),h=Math.floor(p),g=f-m,_=p-h,v=e=>{let t=o[(h*s+m)*4+e],n=o[(h*s+m+1)*4+e],r=o[((h+1)*s+m)*4+e],i=o[((h+1)*s+m+1)*4+e];return(t*(1-g)+n*g)*(1-_)+(r*(1-g)+i*g)*_},y=v(1),b=v(2),x=Math.hypot(y,b)||1e-4,S=(e*r+i)*4;u[S]=y/x,u[S+1]=b/x,u[S+2]=Math.min(1,x*1.4),u[S+3]=1}let d=new e({label:`shoreDir`,width:r,height:r,format:`rgba32float`,data:u});return this.dirTexture=d,this.dirMin.value.copy(t),this.dirSize.value=n,this.uniforms.fields.dirOn.value=1,this.dirRes=r,d}},nn=3.5,rn=null;function an(t=512){if(rn)return rn;let n=performance.now(),r=on(t),i=[{data:r,width:t,height:t}],a=r,o=t;for(;o>1;){let e=o>>1,t=new Uint8Array(e*e*4);for(let n=0;n<e;n++)for(let r=0;r<e;r++)for(let i=0;i<4;i++){let s=a[(2*n*o+2*r)*4+i],c=a[(2*n*o+2*r+1)*4+i],l=a[((2*n+1)*o+2*r)*4+i],u=a[((2*n+1)*o+2*r+1)*4+i];t[(n*e+r)*4+i]=s+c+l+u+2>>2}i.push({data:t,width:e,height:e}),a=t,o=e}let s=new e({label:`surfLace`,width:t,height:t,format:`rgba8unorm`,mips:i.length,usage:[`sample`,`copyDst`]});for(let e=0;e<i.length;e++)s.upload(i[e].data,{mip:e});s.userData={ms:performance.now()-n,size:t};let c=new e({label:`surfLaceNearest`,width:t,height:t,format:`rgba8unorm`,data:r,usage:[`sample`,`copyDst`]});return s.userData.nearest=c,s.userData.mips=i,rn=s,s}function on(e){let t=new Uint8Array(e*e*4),n=(e,t,n)=>{let r=e*374761393+t*668265263+n*2246822519|0;return r=Math.imul(r^r>>>13,1274126177),r^=r>>>16,(r>>>0)/4294967296},r=(e,t,r,i)=>{let a=Math.floor(e),o=Math.floor(t),s=e-a,c=t-o,l=s*s*(3-2*s),u=c*c*(3-2*c),d=e=>(e%r+r)%r,f=n(d(a),d(o),i),p=n(d(a+1),d(o),i),m=n(d(a),d(o+1),i),h=n(d(a+1),d(o+1),i);return(f*(1-l)+p*l)*(1-u)+(m*(1-l)+h*l)*u},i=(e,t,n,i,a=3)=>{let o=0,s=.5,c=0;for(let l=0;l<a;l++)o+=r(e*(1<<l),t*(1<<l),n*(1<<l),i+l*17)*s,c+=s,s*=.5;return o/c},a=(e,t,r,i)=>{let a=Math.floor(e),o=Math.floor(t),s=9,c=9,l=0;for(let u=-1;u<=1;u++)for(let d=-1;d<=1;d++){let f=a+d,p=o+u,m=(f%r+r)%r,h=(p%r+r)%r,g=f+.15+.7*n(m,h,i),_=p+.15+.7*n(m,h,i+1),v=Math.hypot(g-e,_-t);v<s?(c=s,s=v,l=n(m,h,i+2)):v<c&&(c=v)}return[s,c,l]},o=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},s=e*e,c=new Float32Array(s),l=new Float32Array(s),u=new Float32Array(s);for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=(n+.5)/e,a=(t+.5)/e,o=(i(r*3,a*3,3,3)-.5)*.16,s=(i(r*3+5.2,a*3+1.3,3,7)-.5)*.16,d=(i((r+o)*9,(a+s)*9,9,13)-.5)*.07,f=(i((r+o)*9+2.7,(a+s)*9,9,17)-.5)*.07,p=t*e+n;c[p]=r+o+d,l[p]=a+s+f,u[p]=i(c[p]*6,l[p]*6,6,91,3)}let d=new Float32Array(s);for(let n=0;n<e;n++)for(let r=0;r<e;r++){let s=(r+.5)/e,f=(n+.5)/e,p=n*e+r,m=c[p],h=l[p],[g,_,v]=a(m*16,h*16,16,11),y=(_-g)*.5/16,b=u[p],x=(r+e-1)%e,S=(r+1)%e,C=(n+e-1)%e,w=(n+1)%e,T=(u[n*e+S]-u[n*e+x])*e*.5,E=(u[w*e+r]-u[C*e+r])*e*.5,ee=Math.max(Math.hypot(T,E),.5),D=Math.min(Math.abs(b-.5),Math.abs(b-.36),Math.abs(b-.64))/ee,O=i(s*24,f*24,24,5,2),te=o(.52,.36,i(s*10+3.1,f*10,10,31)),k=Math.min(y*1.35+.004,D)/.03125*(.75+.5*O)+te*.22,A=i(s*3,f*3,3,71,4),[ne,,j]=a(s*120,f*120,120,61),re=.1+.22*j,ie=o(re,re*.35,ne)*+(j>.45)*(.25+.75*o(.5,.1,k));d[p]=Math.min(1,k),t[p*4+1]=Math.round(Math.min(1,ie)*255),t[p*4+2]=Math.round(A*255),t[p*4+3]=Math.round(v*255)}let f=new Float32Array(d),p=new Float32Array(s);for(let t=0;t<2;t++){for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=0;for(let i=-2;i<=2;i++)r+=d[t*e+(n+i+e)%e];p[t*e+n]=r/5}for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=0;for(let i=-2;i<=2;i++)r+=p[(t+i+e)%e*e+n];d[t*e+n]=r/5}}for(let e=0;e<s;e++)t[e*4]=Math.round((f[e]+(d[e]-f[e])*o(.12,.45,f[e]))*255);return t}var sn=class{constructor({shoreSim:e}){this.sim=e,this.bump=.7,this.period=1.2,this.maxFlow=2.5,this.module=new j({name:`surfFoam`,deps:[t,e.module,e.shore.module],bindings:{surfFoamLaceTex:{texture:e.lace}},code:this._code()})}_code(){let e=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`};return`
struct SurfFoamArgs {
	coverage: f32,
	foam: f32,
	footprint: f32,
	depth: f32,
	bubbles: f32,
	lagXZ: vec2f,
	normal: vec3f,
	baseNormal: vec3f,
	fresh: f32,
	sim: f32,
	simState: vec4f,
	roller: f32,
	P: vec3f,
};

struct SurfFoamInfo {
	foam: f32,
	density: f32,
	height: f32,
	surf: f32,
	ww: f32,
	relief: f32,
	selfShadow: f32,
	cavity: f32,
	// relief split into world-space patterns and their weights: the weights come from values
	// interpolated across the water mesh (fresh whitewater, depth, footprint), so the screen-space
	// gradient of a weight is constant per triangle; differentiating the product drew every mesh
	// triangle as a flat facet into the foam. Only the patterns are differentiated.
	reliefPat: f32, // whitewater lumps (m), relief = reliefPat * reliefK
	reliefK: f32,
	thinPat: f32, // thin foam: height = thinPat * thinK + bubPat * bubK
	thinK: f32,
	bubPat: f32,
	bubK: f32,
};

// Henyey-Greenstein phase (1/sr)
fn surfFoamPhaseHG( cosT: f32, g: f32 ) -> f32 {
	let g2 = g * g;
	return ( ( 1.0 - g2 ) / ( 4.0 * PI ) ) / pow( max( 1.0 + g2 - cosT * 2.0 * g, 1e-4 ), 1.5 );
}

fn surfFoamHash11( x: f32 ) -> f32 { return fract( sin( x * 91.7 + 17.3 ) * 43758.5453 ); }

// Lace distance (0 on a bubble strand .. 1 in a hole) at pattern coordinates q (m), carried by
// flow (m/s in the same coordinates) with the dual-phase flow map. salt decorrelates layers.
fn surfFoamFlowLace( q: vec2f, flow: vec2f, salt: f32 ) -> vec4f {
	let t = frame.time / ${e(this.period)};
	let v = clamp( flow, vec2f( - ${e(this.maxFlow)} ), vec2f( ${e(this.maxFlow)} ) ) * ${e(this.period)};
	var out = vec4f( 0.0 );
	for ( var k = 0; k < 2; k++ ) {
		let tk = t + ( f32( k ) * 0.5 + salt * 0.37 );
		let ph = fract( tk );
		let cycle = floor( tk ) + ( f32( k ) * 13.1 + salt * 5.7 );
		let jitter = vec2f( surfFoamHash11( cycle ), surfFoamHash11( cycle + 0.5 ) ) * 7.0;
		let p = ( q - v * ( ph - 0.5 ) ) / ${e(nn)} + jitter;
		let w = 1.0 - abs( ph * 2.0 - 1.0 );
		out += textureSample( surfFoamLaceTex, smpAnisoRepeat, p ) * w;
	}
	return out; // the two weights always add up to 1
}

fn surfFoamBigAt( qq: vec2f, pflow: vec2f ) -> f32 {
	return sqrt( surfFoamFlowLace( qq / 6.0, pflow / 6.0, 2.0 ).x );
}

// coverage: total foam amount (0..1, all sources); foam: the default (offshore whitecap) foam;
// footprint: pixel size on the surface (m); depth: sea depth; bubbles: fine bubble detail;
// normal: surface normal; fresh: whitewater made by the breaking wave right here (roller,
// plunge point, swash front); sim: foam carried by the water (ShoreSim, already kept off the
// clear face of plunging waves); simState: shoreSimSample() at this pixel; roller: relief of
// the whitewater roller (m)
fn surfFoamShading( a: SurfFoamArgs ) -> SurfFoamInfo {
	// world position of the fragment (the pattern is in world space); a caller that left P unset
	// (zero) gets the rest position instead: close, but the lace then rides the horizontal wave motion
	let P = select( a.P, vec3f( a.lagXZ.x, frame.seaLevel, a.lagXZ.y ), all( a.P == vec3f( 0.0 ) ) );
	let xz = P.xz;
	let coverage = a.coverage;
	var opacity = a.foam;
	var density = sat( coverage );
	var height = 0.0;
	var wwOut = 0.0; // how much of it is whitewater (deeper crevices)
	var wwRelief = 0.0; // relief of the whitewater (m)
	var wwShadow = 1.0; // sun visibility inside the churn
	var wwCav = 1.0; // sky visibility in its crevices
	var reliefPat = 0.0; var reliefK = 0.0;
	var thinPat = 0.0; var thinK = 0.0;
	var bubPat = 0.0; var bubK = 0.0;
	// surf look near the beach, the default whitecap look offshore
	let surf = smoothstep( 7.0, 3.0, a.depth ) * shoreSimInside( shoreSimUvOf( xz ) );
	if ( surf > 0.0 && coverage > 0.04 ) {

		// flow of the water here, from the shore simulation (along the local wave direction)
		let dir = shoreDirAt( xz ).xy;
		let speed = a.simState.w;
		let flow = dir * speed;

		// --- pattern: world-space lace carried by the flow; on steep faces a vertical projection
		// (along the crest x height) rolling down the face with the roller
		// (from the normal of the wave itself: steep ripple facets must not switch the projection,
		// that drew combs of vertical streaks into the foam on flat water and on the swash)
		let steep = smoothstep( 0.82, 0.5, a.baseNormal.y );
		let ww = sat( a.fresh * 1.4 );
		// far pixels (a lace cell under a few pixels) only use the pattern's average (see "far" below):
		// skip the lace and whitewater lump lookups there
		let farOnly = a.footprint >= 0.12;
		var flat = vec4f( 0.5 );
		if ( ! farOnly ) { flat = surfFoamFlowLace( xz, flow, 0.0 ); }
		var lace = flat;
		// lumps of tumbling whitewater (~0.6 m), only where there is whitewater
		var lumps = 0.5;
		let tangent = vec2f( - dir.y, dir.x );
		// (compressed vertically: a front only a metre or two high must not show single lumps as columns)
		// (the along-crest coordinate warped by low-frequency noise: the 3.5 m lace tile must not repeat as a
		// row of identical lumps and spikes along the break)
		let al = dot( xz, tangent );
		let qv = vec2f( al + sin( al * 0.19 + 0.8 ) * 2.1 + sin( al * 0.47 + 2.9 ) * 0.6 + sin( P.y * 1.7 + al * 0.11 ) * 0.5, P.y * 1.1 );
		if ( steep > 0.01 && ! farOnly ) {
			let vert = surfFoamFlowLace( qv, vec2f( 0.0, -0.9 ), 1.0 );
			lace = mix( flat, vert, steep );
		}
		// Churning whitewater is a pile of foam lumps at several scales (tumbling masses ~1.3 m,
		// clumps ~0.5 m, bubble clusters ~0.2 m): a relief (m) for the normals, sunlit caps and
		// self-shadowed crevices (a short march toward the sun through the lump field)
		if ( ww > 0.02 && ! farOnly ) {
			let L = frame.sunDir;
			let pq = mix( xz, qv, steep );
			let pflow = mix( flow, vec2f( 0.0, -0.9 ), steep );
			let big = surfFoamBigAt( pq, pflow );
			let mid = sqrt( surfFoamFlowLace( pq / 2.2, pflow / 2.2, 3.0 ).x );
			lumps = big * 0.6 + mid * 0.4;
			let A = 0.22; // relief of the lumps (m)
			reliefPat = big * A + mid * ( A * 0.45 ) + ( 1.0 - lace.x ) * ( A * 0.12 );
			wwRelief = reliefPat * ww;
			// the sun direction in the pattern's coordinates, and its elevation above the local surface
			let Lp = mix( L.xz, vec2f( dot( L.xz, tangent ), L.y * 1.1 ), steep );
			let Ld = Lp / max( length( Lp ), 1e-3 );
			let NdL = dot( a.normal, L );
			let tanE = NdL / max( length( L - a.normal * NdL ), 0.05 );
			var occ = 0.0;
			let steps = array<f32, 3>( 0.14, 0.34, 0.7 );
			for ( var i = 0; i < 3; i++ ) {
				let d = steps[ i ];
				let hk = surfFoamBigAt( pq + Ld * d, pflow );
				occ = max( occ, smoothstep( 0.0, 0.05, ( hk - big ) * A - tanE * d ) );
			}
			wwShadow = 1.0 - occ * mix( 0.85, 0.7, steep );
			// crevices between the lumps: occluded from the sky too
			wwCav = mix( 0.5, 1.0, smoothstep( 0.05, 0.75, lumps ) );
		}

		// --- whitewater: the aerated mass of a roller / plunge / swash front. Dense and opaque, its
		// surface boiling: lumps with shaded crevices between them, bubble clusters on each; it only
		// tears (and shows water through) at its edges.
		let boil = lace.x * 0.7 + lace.z * 0.3;
		// (the edge of the churn is torn by its lumps: ragged fingers, not a clean boundary)
		let wwEdge = smoothstep( 0.25, 0.75, ww * 1.35 - boil * 0.3 - ( 1.0 - lumps ) * 0.5 );
		let whitewater = ( ww * 0.25 + wwEdge * 0.75 ) * ( ( 1.0 - boil ) * 0.12 + 0.88 );

		// --- foam carried by the water: a lacy web of bubble strands and clusters around holes. With
		// more foam the strands widen into a mat; as it spreads and thins it tears into filaments.
		// (w: strand half-width; the pattern covers 6% of the area at w = 0.1, 34% at 0.3, 82% at 0.6)
		let c = sat( ( a.sim + max( coverage - a.sim - a.fresh, 0.0 ) * 0.5 - 0.05 ) / 0.95 );
		// hole edges are ragged (bubble clusters), hole sizes vary between patches
		let w = max( pow( c, 1.4 ) * 0.9 * ( lace.z * 0.5 + 0.75 ) + ( lace.y - 0.5 ) * 0.06, 0.0 );
		let soft = 0.05 + a.footprint * 4.5;
		let mat = ( 1.0 - smoothstep( w - soft, w + soft, lace.x ) ) * smoothstep( 0.0, 0.05, c );
		// scattered bubbles in the holes next to the strands
		let bub = lace.y * smoothstep( w + 0.25, w, lace.x ) * smoothstep( 0.02, 0.2, c ) * 0.5;
		// thin foam is translucent and uneven, thick foam is opaque
		let inner = sat( ( w - lace.x ) / 0.25 );
		let laceFoam = max( mat * sat( inner * 0.35 + 0.45 + lace.z * 0.3 ), bub );

		// once a lace cell (~0.2 m) covers a few pixels, use the average of the pattern
		let far = smoothstep( 0.03, 0.12, a.footprint );
		let average = max( sat( pow( w, 1.45 ) * 1.9 ) * 0.8, ww * 0.95 );
		let near = max( laceFoam, whitewater );
		opacity = mix( a.foam, mix( near, average, far ), surf );

		// optical thickness (thin foam is translucent, thick foam scatters like snow) and a relief
		// height for the lighting: lumpy boiling whitewater, thick foam higher than its thin edges
		density = max( sat( c * 1.3 ) * ( inner * 0.5 + 0.5 ), ww );
		let reliefThin = inner * sat( c * 1.5 );
		let relief = reliefThin * ( 1.0 - ww );
		wwOut = ww * ( 1.0 - far * 0.6 );
		// far away the lumps average out: a mean shadowing of the churn instead
		wwShadow = mix( wwShadow, 0.82, far );
		wwCav = mix( wwCav, 0.8, far );
		wwRelief *= 1.0 - far;
		height = ( relief + a.bubbles * 0.15 ) * surf * ( 1.0 - far );
		reliefK = ww * ( 1.0 - far );
		thinPat = reliefThin;
		thinK = ( 1.0 - ww ) * surf * ( 1.0 - far );
		bubPat = a.bubbles * 0.15;
		bubK = surf * ( 1.0 - far );
	}

	return SurfFoamInfo( opacity, density, height, surf, wwOut, wwRelief, wwShadow, wwCav, reliefPat, reliefK, thinPat, thinK, bubPat, bubK );
}

// Foam radiance: a dense scatterer, wrapped diffuse sun (light diffuses through the bubbles),
// sky ambient, darker in the dips of the bubbly relief, glowing at thin edges when backlit.
fn surfFoamLight( info: SurfFoamInfo, N: vec3f, L: vec3f, V: vec3f, sun: vec3f, P: vec3f ) -> vec3f {
	let ww = info.ww;
	let cavity = info.cavity;
	// relief normal from the screen-space gradient of the height (Mikkelsen surface gradient): the
	// thin-foam relief (in units of ~3 cm) plus the whitewater lumps (m)
	// (gradients of the world-space patterns only, scaled by their weights: see SurfFoamInfo)
	let kb = ${e(this.bump*.04)};
	let dpx = dpdx( P );
	let dpy = dpdy( P );
	let dhdx = dpdx( info.reliefPat ) * info.reliefK + ( dpdx( info.thinPat ) * info.thinK + dpdx( info.bubPat ) * info.bubK ) * kb;
	let dhdy = dpdy( info.reliefPat ) * info.reliefK + ( dpdy( info.thinPat ) * info.thinK + dpdy( info.bubPat ) * info.bubK ) * kb;
	let r1 = cross( dpy, N );
	let r2 = cross( N, dpx );
	let det = dot( dpx, r1 );
	let grad = ( r1 * dhdx + r2 * dhdy ) * sign( det );
	let Nf = normalize( N * abs( det ) - grad + N * 1e-6 );
	let NdL = dot( Nf, L );
	// foam lets light diffuse into it (wrapped lighting); churning whitewater much less so: its sides
	// facing away from the sun are shaded grey-blue by the sky, its caps sunlit, its crevices in the
	// shadow of the lumps around them
	let wrap = mix( 0.45, 0.12, ww );
	let diff = sat( NdL * ( 1.0 - wrap ) + wrap ) * mix( 1.0, info.selfShadow, ww );
	// dips between the lumps are shaded by the lumps around them (sky occlusion)
	let ao = mix( mix( 1.0, info.height * 0.3 + 0.76, info.surf ), cavity, ww );
	// light through thin aerated water (torn edges, thin foam, spray-soaked lips): green-white,
	// strongly forward scattered
	let thin = ( 1.0 - info.density ) * 0.8 + ww * ( 1.0 - cavity ) * 0.3;
	let trans = surfFoamPhaseHG( dot( - V, L ), 0.55 ) * thin * 1.3;
	let transCol = mix( vec3f( 1.0 ), vec3f( 0.6, 0.92, 0.82 ), ww * 0.7 + 0.3 );
	// light bounced around inside the churn (from its sunlit lumps) keeps the shaded foam from going
	// as dark and as blue as the open sky alone would make it
	let sky = frame.skyIrradiance;
	let skyGrey = vec3f( dot( sky, vec3f( 0.2126, 0.7152, 0.0722 ) ) );
	let amb = mix( sky, skyGrey, ww * 0.35 ) * ao + sun * ( ww * 0.05 ) * ao;
	return ( sun * ( diff * mix( 1.0, sqrt( cavity ), ww ) / PI + transCol * trans ) + amb ) * 0.86;
}
`}shading(){return this.module}},cn=class{constructor(r,{terrainGPU:i,shore:a,center:o=new h(10,-25),size:s=380,res:c=768}){this.renderer=r,this.terrain=i,this.shore=a,this.res=c,this.uniforms=new n(`ShoreSimParams`,{min:[`vec2f`,new h(o.x-s/2,o.y-s/2)],size:[`f32`,s],dryTime:[`f32`,28],foamLife:[`f32`,4.5],surfFoamLife:[`f32`,2.6],residueLife:[`f32`,5],foamGen:[`f32`,1],depositGain:[`f32`,.02]});let l=this.uniforms.fields;this.uMin=l.min,this.uSize=l.size,this.dryTime=l.dryTime,this.foamLife=l.foamLife,this.surfFoamLife=l.surfFoamLife,this.residueLife=l.residueLife,this.foamGen=l.foamGen,this.depositGain=l.depositGain,this.lace=an(),a.buildDirTexture({min:new h(o.x-s/2,o.y-s/2),size:s});let u=t=>new e({label:t,width:c,height:c,format:`rgba16float`,usage:[`sample`,`storage`,`copySrc`,`copyDst`]});this.stateA=u(`shoreStateA`),this.stateB=u(`shoreStateB`),this.deposit=new b({label:`shoreDeposit`,count:c*c,type:`u32`});let d=this.lace.userData.size;this.module=new j({name:`shoreSim`,deps:[t],uniforms:this.uniforms,uniformName:`shoreSimP`,bindings:{shoreSimStateTex:{texture:this.stateA},shoreSimLaceNearest:{texture:this.lace.userData.nearest}},code:`
const SHORE_SIM_RES: f32 = ${c}.0;
const SHORE_SIM_LACE_TILE: f32 = ${nn};

fn shoreSimUvOf( xz: vec2f ) -> vec2f {
	return ( xz - shoreSimP.min ) / shoreSimP.size;
}

fn shoreSimInside( uv: vec2f ) -> f32 {
	return smoothstep( 0.0, 0.02, uv.x ) * smoothstep( 1.0, 0.98, uv.x ) * smoothstep( 0.0, 0.02, uv.y ) * smoothstep( 1.0, 0.98, uv.y );
}

// bilinear state at texture coordinate uv, from 4 loads
fn shoreSimStateAt( uv: vec2f ) -> vec4f {
	let fp = clamp( uv * SHORE_SIM_RES - 0.5, vec2f( 0.0 ), vec2f( SHORE_SIM_RES - 1.001 ) );
	let i = vec2i( floor( fp ) );
	let t = fract( fp );
	let a = textureLoad( shoreSimStateTex, i, 0 );
	let b = textureLoad( shoreSimStateTex, i + vec2i( 1, 0 ), 0 );
	let c = textureLoad( shoreSimStateTex, i + vec2i( 0, 1 ), 0 );
	let d = textureLoad( shoreSimStateTex, i + vec2i( 1, 1 ), 0 );
	return mix( mix( a, b, t.x ), mix( c, d, t.x ), t.y );
}

// raw state (foam, wetness, residue amount, lace offset), faded out at the region border
fn shoreSimState( xz: vec2f ) -> vec4f {
	let uv = shoreSimUvOf( xz );
	var out = vec4f( 0.0 );
	if ( uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 ) {
		out = shoreSimStateAt( uv ) * shoreSimInside( uv );
	}
	return out;
}

// vec4( foam amount on the water, sand wetness, foam amount left on the sand, flow speed ).
// Used by the water (x, w), the underwater lighting (x) and the terrain (y, z; for the lacy look
// of the foam left on the sand use shoreSimSandFoam()). No sampler bindings.
fn shoreSimSample( xz: vec2f ) -> vec4f {
	return shoreSimState( xz );
}

// bilinear lace lookup from 4 loads of the nearest-filtered copy (no sampler binding needed)
fn shoreSimLaceLoad( q: vec2f ) -> vec4f {
	let fp = q / SHORE_SIM_LACE_TILE * ${d}.0 - 0.5;
	let i = vec2i( floor( fp ) );
	let t = fract( fp );
	let m = vec2i( ${d-1} );
	let a = textureLoad( shoreSimLaceNearest, i & m, 0 );
	let b = textureLoad( shoreSimLaceNearest, ( i + vec2i( 1, 0 ) ) & m, 0 );
	let c = textureLoad( shoreSimLaceNearest, ( i + vec2i( 0, 1 ) ) & m, 0 );
	let d = textureLoad( shoreSimLaceNearest, ( i + vec2i( 1, 1 ) ) & m, 0 );
	return mix( mix( a, b, t.x ), mix( c, d, t.x ), t.y );
}

// Foam left on the sand (0..1): thin bubble lines and single bubbles where the draining water
// left its foam, popping patch by patch as it dries. Static on the sand (world space). s:
// shoreSimSample( xz ). (h: the ground height at xz, unused.)
fn shoreSimSandFoam( xz: vec2f, s: vec4f, h: f32 ) -> f32 {
	let r = s.z;
	// (screen-space footprint first: derivatives before the branch)
	let fp = length( fwidth( xz ) ) / SHORE_SIM_LACE_TILE * ${d}.0;
	var out = 0.0;
	if ( r > 0.01 ) {
		let lace = shoreSimLaceLoad( xz + 11.3 );
		// fade to the average where a pixel covers several strands (no mipmaps on the load path)
		let near = smoothstep( 3.0, 1.2, fp );
		let keep = smoothstep( lace.w * 0.55, lace.w * 0.55 + 0.08, r ); // staggered popping
		// thin bubble lines where the strands were, a little wider where more foam was left
		let lw = r * 0.1 + 0.06;
		let strand = ( 1.0 - smoothstep( lw, lw + 0.07, lace.x ) ) * ( lace.z * 0.5 + 0.6 );
		let lines = max( strand * smoothstep( 0.02, 0.25, r ) * keep, lace.y * keep * 0.8 );
		out = mix( smoothstep( 0.08, 0.6, r ) * 0.12, lines, near ) * 0.85;
	}
	return out;
}
`}),this.depositModule=new j({name:`shoreSimDeposit`,deps:[this.module],bindings:{shoreSimDepositA:{storage:this.deposit,access:`read_write`,type:`atomic<u32>`}},code:`
fn shoreSimDepositAt( xz: vec2f, n: u32 ) {
	let uv = shoreSimUvOf( xz );
	if ( uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 ) {
		let ij = vec2u( uv * SHORE_SIM_RES );
		atomicAdd( &shoreSimDepositA[ ij.y * ${c}u + ij.x ], n );
	}
}
`}),this.kernel=new A({label:`Shore Sim`,modules:[this.module,a.module,i.module],workgroupSize:[8,8,1],bindings:{shoreSimOut:{storageTexture:this.stateB,access:`write`},shoreSimDeposit:{storage:this.deposit,access:`read_write`,type:`u32`},shoreSimLace:{texture:this.lace}},code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	if ( gid.x >= ${c}u || gid.y >= ${c}u ) { return; }
	let ij = vec2f( gid.xy );
	let uv = ( ij + 0.5 ) / SHORE_SIM_RES;
	let p = shoreSimP.min + uv * shoreSimP.size;
	let ground = terrainHeightAt( p );
	let depth = frame.seaLevel - ground;
	let dt = frame.dt;

	let here = textureLoad( shoreSimStateTex, vec2i( gid.xy ), 0 );
	let di = gid.y * ${c}u + gid.x;
	let drops = f32( shoreSimDeposit[ di ] );
	if ( drops > 0.0 ) {
		shoreSimDeposit[ di ] = 0u;
	}

	// far from the surf and swash zone nothing happens: just let everything decay
	if ( depth > 7.0 || ground > 3.2 ) {
		let k = exp( - dt / 2.0 );
		textureStore( shoreSimOut, gid.xy, vec4f( here.x * k, here.y * exp( - dt / shoreSimP.dryTime ), here.z * k, 0.0 ) );
		return;
	}

	let sw = shoreEvaluateWorld( p, depth, ground );

	// fraction of this texel covered by water: open water, or the swash sheet up to its leading
	// edge (soft over one texel, so no field stored here shows the texel grid)
	let cov = select( sat( ( sw.runup - sw.inland ) / ( shoreSimP.size / SHORE_SIM_RES ) + 0.5 ), 1.0, depth > 0.03 );
	let covered = cov > 0.5;
	let vel = select( vec2f( 0.0 ), sw.flow, covered );

	// semi-Lagrangian advection (backtrace)
	let back = uv - vel * dt / shoreSimP.size;
	let prev = shoreSimStateAt( back );

	// foam: made where the bore roller / plunge point / swash front pass, torn into patches by
	// the mottling of the lace texture, then it decays (bubbles rising and popping) and drains
	// into the sand once the water has gone
	let mott = textureSampleLevel( shoreSimLace, smpLinearRepeat, p / ( SHORE_SIM_LACE_TILE * 4.3 ), 2.0 ).z;
	let patchK = smoothstep( 0.25, 0.75, mott ) * 0.8 + 0.35;
	let swashy = smoothstep( 0.35, 0.05, depth );
	// dense foam collapses within a second or two (big bubbles burst first), the lace it leaves lingers
	let lace = mix( shoreSimP.surfFoamLife, shoreSimP.foamLife, swashy );
	let life = mix( 0.7, mix( lace, 0.8, smoothstep( 0.3, 0.8, prev.x ) ), cov );
	let gen = ( sw.foam * 2.2 + sw.swashFoam * 1.4 ) * patchK * cov;
	// the foam is diluted where the flow spreads it out (the uprush thinning as it climbs, the
	// backwash draining): d(foam)/dt = - foam * du/ds along the flow
	let h = shoreSimP.size / SHORE_SIM_RES;
	let dirH = sw.dir * ( h / shoreSimP.size );
	let uAhead = shoreSimStateAt( uv + dirH ).w;
	let uBehind = shoreSimStateAt( uv - dirH ).w;
	let spreadRate = max( ( uAhead - uBehind ) / ( 2.0 * h ), 0.0 );
	let splash = drops * shoreSimP.depositGain * cov;
	let foam = min( prev.x * exp( - dt * ( 1.0 / life + spreadRate ) ) + gen * shoreSimP.foamGen * dt + splash, 1.0 );

	// wetness: saturated while covered, then dries
	let wet = max( here.y * exp( - dt / shoreSimP.dryTime ), cov );

	// residue: foam stranded on the sand when the water leaves (the draining film gathers its
	// bubbles into lines, so it concentrates); washed away by the next uprush
	let stranded = min( here.x * 2.4, 1.0 ) * ( 1.0 - cov );
	let residue = max( here.z * mix( exp( - dt / shoreSimP.residueLife ), 0.85, cov ), stranded );

	textureStore( shoreSimOut, gid.xy, vec4f( foam, wet, residue, dot( vel, sw.dir ) ) );
}
`})}update(){this.kernel.dispatch(this.kernel.groups(this.res,this.res));let e={width:this.res,height:this.res};y.getEncoder().copyTextureToTexture({texture:this.stateB.getGPU()},{texture:this.stateA.getGPU()},e)}},ln=class{constructor(n,i,{res:a,grid:o,depths:s,name:c,slopeLevel:u,margin:d}){this.fft=n,this.cascade=i,this.tile=n.sizes[i],this.res=a,this.margin=d,this.grid=Math.ceil(o*(1+2*d)),this.depths=s,this.texture=new e({label:c,width:a,height:a,format:`rgba16float`,mips:!0,usage:[`sample`,`render`,`storage`,`copyDst`,`copySrc`],sampler:`anisoRepeat`}),this.target={texture:this.texture};let f=this.grid,p=f+1,m=new Uint32Array(f*f*6);for(let e=0,t=0;e<f;e++)for(let n=0;n<f;n++){let r=e*p+n;m[t++]=r,m[t++]=r+1,m[t++]=r+p,m[t++]=r+p,m[t++]=r+1,m[t++]=r+p+1}this.indexCount=m.length,this.indexBuffer=y.device.createBuffer({label:c+` indices`,size:m.byteLength,usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),y.queue.writeBuffer(this.indexBuffer,0,m),this.mipChain=new st(this.texture,c);let h=this.tile;this.pipelines=[];for(let e=0;e<s.length;e++){let a=s[e],o=`
struct CauOut { @builtin( position ) pos: vec4f, @location( 0 ) vOld: vec2f, @location( 1 ) vNew: vec2f };

@vertex fn vs( @builtin( vertex_index ) vi: u32 ) -> CauOut {
	// vertex of a ${this.grid} x ${this.grid} quad grid over [-margin, 1 + margin]^2 (indexed)
	let cx = vi % ${this.grid+1}u; let cy = vi / ${this.grid+1}u;
	let uv = vec2f( vec2u( cx, cy ) ) / ${this.grid}.0 * ${(1+2*d).toFixed(4)} - ${d.toFixed(4)};
	let d = textureSampleLevel( oceanDerivatives, smpLinearRepeat, uv, ${i}, ${u.toFixed(3)} );
	let s = vec2f( d.x / max( d.z + 1.0, 0.3 ), d.y / max( d.w + 1.0, 0.3 ) );
	let n = normalize( vec3f( - s.x, 1.0, - s.y ) );
	let T = refract( - frame.sunDir, n, 1.0 / 1.333 );
	let tDown = max( - T.y, 0.15 );
	// flat-surface refraction offset is removed so the pattern stays registered with the
	// entry point (the lookup re-applies it with the real depth)
	let T0 = refract( - frame.sunDir, vec3f( 0.0, 1.0, 0.0 ), 1.0 / 1.333 );
	let off = ( T.xz / tDown - T0.xz / max( - T0.y, 0.15 ) ) * ${a.toFixed(3)};
	let p = uv * ${h};
	let qq = p + off;
	var o: CauOut;
	o.vOld = p;
	o.vNew = qq;
	let ndc = qq / ${h} * 2.0 - 1.0;
	o.pos = vec4f( ndc.x, ndc.y, 0.0, 1.0 );
	return o;
}

@fragment fn fs( in: CauOut ) -> @location( 0 ) vec4f {
	// area ratio between the surface patch and its image on the floor
	let ao = abs( dpdx( in.vOld ).x * dpdy( in.vOld ).y - dpdx( in.vOld ).y * dpdy( in.vOld ).x );
	let an = abs( dpdx( in.vNew ).x * dpdy( in.vNew ).y - dpdx( in.vNew ).y * dpdy( in.vNew ).x );
	// soft limit: a single nearly-folded cell must not become a flat white hot spot (the
	// finite sun disk spreads real caustic peaks to a few times the mean anyway)
	let I = ao / max( an + ao * ( 1.0 / 8.0 ), 1e-9 );
	return vec4f( ${e===0?`I`:`0.0`}, ${e===1?`I`:`0.0`}, 0.0, 1.0 );
}
`,f=l({modules:[t,n.module],code:o,stage:`render`,label:c}),p=r(f.code,c),m={srcFactor:`one`,dstFactor:`one`,operation:`add`},g=y.renderPipeline({label:c+e,layout:y.device.createPipelineLayout({bindGroupLayouts:[f.group0.layout,f.bindings.layout]}),vertex:{module:p,entryPoint:`vs`},fragment:{module:p,entryPoint:`fs`,targets:[{format:`rgba16float`,blend:{color:m,alpha:m}}]},primitive:{topology:`triangle-list`,cullMode:`none`}});this.pipelines.push({pipeline:g,bindings:f.bindings,group0:f.group0})}}render(){let e=y.getEncoder().beginRenderPass({label:this.texture.label,colorAttachments:[{view:this.texture.view({dimension:`2d`,baseMipLevel:0,mipLevelCount:1}),clearValue:[0,0,0,0],loadOp:`clear`,storeOp:`store`}]});e.setIndexBuffer(this.indexBuffer,`uint32`);for(let t of this.pipelines)e.setPipeline(y.ready(t.pipeline)),e.setBindGroup(0,t.group0.getBindGroup()),e.setBindGroup(1,t.bindings.getBindGroup()),e.drawIndexed(this.indexCount,1);e.end()}mips(e){this.mipChain.dispatch(e)}},un=class{constructor(e,t){this.renderer=e,this.fft=t,this.params=new n(`CausticsParams`,{strength:[`f32`,.75]},{label:`caustics`}),this.strength=this.params.fields.strength,this.detail=null;let r=t.cascades-1;this.fine=new ln(t,r,{res:512,grid:256,depths:[1.2,4],name:`causticsFine`,slopeLevel:1,margin:.35}),this.broad=new ln(t,r-1,{res:256,grid:128,depths:[3,9],name:`causticsBroad`,slopeLevel:.5,margin:.35}),this._module=null}update(){this.fine.render(this.renderer),this.broad.render(this.renderer),y.computePass(`Caustics Mips`,e=>{this.fine.mips(e),this.broad.mips(e)})}get module(){if(this._module)return this._module;let e=this.detail,n=this.fine,r=this.broad;return this._module=new j({name:`caustics`,deps:[t,e?e.module:null],uniforms:this.params,uniformName:`caustics`,bindings:{causticsFineTex:{texture:n.texture},causticsBroadTex:{texture:r.texture}},code:`
// the blur level is the least filtering; with a footprint, each gradient is stretched to at
// least that level's texel size
fn _causticsStretch( g: vec2f, minLen: f32 ) -> vec2f { return g * max( minLen / max( length( g ), 1e-9 ), 1.0 ); }
fn _causticsFetchFine( uv: vec2f, lvl: f32, gdx: vec2f, gdy: vec2f, useGrad: bool ) -> vec4f {
	if ( ! useGrad ) { return textureSampleLevel( causticsFineTex, smpAnisoRepeat, uv, lvl ); }
	let minLen = exp2( lvl ) / ${n.res}.0;
	return textureSampleGrad( causticsFineTex, smpAnisoRepeat, uv, _causticsStretch( gdx / ${n.tile}, minLen ), _causticsStretch( gdy / ${n.tile}, minLen ) );
}
fn _causticsFetchBroad( uv: vec2f, lvl: f32, gdx: vec2f, gdy: vec2f, useGrad: bool ) -> vec4f {
	if ( ! useGrad ) { return textureSampleLevel( causticsBroadTex, smpAnisoRepeat, uv, lvl ); }
	let minLen = exp2( lvl ) / ${r.res}.0;
	return textureSampleGrad( causticsBroadTex, smpAnisoRepeat, uv, _causticsStretch( gdx / ${r.tile}, minLen ), _causticsStretch( gdy / ${r.tile}, minLen ) );
}

// gust / slick factor of the caustics at xz (1 without sea detail)
fn causticsDetailK( xz: vec2f ) -> f32 {
${e?`	let det = seaDetailSample( xz );
	return mix( 0.55, 1.25, det.gust ) * ( 1.0 - det.slick * 0.6 );`:`	return 1.0;`}
}

// mono: one fine lookup instead of three (no chromatic dispersion); detailK < 0: evaluated here
fn _causticsSample( P: vec3f, depth: f32, level: f32, slope: vec2f, foam: f32, hasFoam: bool, gdx: vec2f, gdy: vec2f, useGrad: bool, mono: bool, detailK: f32 ) -> vec3f {
	// the light reaching this point entered the water up-sun along the refracted sun ray
	let n = normalize( vec3f( - slope.x, 1.0, - slope.y ) );
	let Ls = refract( - frame.sunDir, n, 1.0 / 1.333 );
	let tDown = max( - Ls.y, 0.15 );
	let entry = P.xz - Ls.xz * ( depth / tDown );

	// deeper -> softer (finite sun disk + forward scattering)
	let blur = select( clamp( depth * 0.4 - 0.2, 0.0, 3.0 ), level, level >= 0.0 );
	let wD = sat( ( depth - 1.2 ) / 2.8 ); // blend between the two focal planes

	let uvF = entry / ${n.tile};
	let tg = _causticsFetchFine( uvF, blur, gdx, gdy, useGrad );
	let g = mix( tg.x, tg.y, wD );
	var r = g;
	var b = g;
	if ( ! mono ) {
		// slight chromatic dispersion: each color lands a little apart along the sun direction
		let disp = normalize( Ls.xz + vec2f( 1e-4, 0.0 ) ) * ( depth * 0.0035 );
		let tr = _causticsFetchFine( uvF + disp / ${n.tile}, blur, gdx, gdy, useGrad );
		let tb = _causticsFetchFine( uvF - disp / ${n.tile}, blur, gdx, gdy, useGrad );
		r = mix( tr.x, tr.y, wD );
		b = mix( tb.x, tb.y, wD );
	}
	let broad = _causticsFetchBroad( entry / ${r.tile}, 1.5, gdx, gdy, useGrad );
	let br = mix( broad.x, broad.y, sat( depth / 9.0 ) );
	let c = vec3f( r, g, b ) * mix( 1.0, br, 0.6 );

	// no caustics right at the surface, strongest in the first metres, fading with depth
	var k = smoothstep( 0.03, 0.5, depth ) * exp( depth * -0.06 ) * caustics.strength;
	k *= select( causticsDetailK( entry ), detailK, detailK >= 0.0 );
	if ( hasFoam ) { k *= 1.0 - sat( foam ); }
	let result = mix( vec3f( 1.0 ), c, k );
	// foam and bubble clouds scatter the light back up: the floor under them is shaded
	return select( result, result * ( 1.0 - sat( foam ) * 0.6 ), hasFoam );
}

fn causticsSample( P: vec3f, depth: f32, slope: vec2f, foam: f32, gdx: vec2f, gdy: vec2f ) -> vec3f {
	return _causticsSample( P, depth, -1.0, slope, foam, true, gdx, gdy, true, false, -1.0 );
}

fn causticsSampleBaked( P: vec3f, depth: f32, slope: vec2f, foam: f32, gdx: vec2f, gdy: vec2f, detailK: f32 ) -> vec3f {
	return _causticsSample( P, depth, -1.0, slope, foam, true, gdx, gdy, true, false, detailK );
}

// without the chromatic dispersion (one fine lookup): the water's refraction source, seen blurred
fn causticsSampleBakedMono( P: vec3f, depth: f32, slope: vec2f, foam: f32, gdx: vec2f, gdy: vec2f, detailK: f32 ) -> vec3f {
	return _causticsSample( P, depth, -1.0, slope, foam, true, gdx, gdy, true, true, detailK );
}

fn causticsSampleLevel( P: vec3f, depth: f32, level: f32 ) -> vec3f {
	return _causticsSample( P, depth, level, vec2f( 0.0 ), 0.0, false, vec2f( 0.0 ), vec2f( 0.0 ), false, false, -1.0 );
}

fn causticsSampleShaft( P: vec3f, depth: f32, level: f32, detailK: f32 ) -> vec3f {
	return _causticsSample( P, depth, level, vec2f( 0.0 ), 0.0, false, vec2f( 0.0 ), vec2f( 0.0 ), false, true, detailK );
}
`}),this._module}get fineTex(){return this.fine.texture}get broadTex(){return this.broad.texture}},X=512,dn=[128,1024];function fn({fft:r,caustics:i,clouds:a=null,terrain:o=null,shore:s=null,surface:l=null,shoreSim:u=null}){let d=new n(`UnderwaterParams`,{reach:[`f32`,3]},{label:`underwater`});d.onBeforePack=()=>{d.fields.reach.value=s&&s.amplitude?s.amplitude.value*1.5+1.2:3};let f=!!o,m=!!(s&&o),g=[t,c,r.module,o&&o.module,m&&s.module,u&&u.module,i&&i.module,a&&a.module,l&&l.attenuationModule],_=Math.min(3,r.cascades),v=Math.min(2,r.cascades),y=new j({name:`underwater`,deps:g,uniforms:d,uniformName:`underwater`,code:`
struct UnderwaterLongWaves { height: f32, slope: vec2f, foam: f32 };

// long waves at xz: height, slope and foam from the coarse FFT cascades and the shore waves
// texel: the bake's texel size (m); the cascades are read no finer than it (level >= 2)
fn underwaterLongWaves( xz: vec2f, texel: f32 ) -> UnderwaterLongWaves {
	let seaDepth = ${f?`frame.seaLevel - terrainHeightAt( xz )`:`50.0`};
	var h = 0.0;
	var slope = vec2f( 0.0 );
	for ( var c = 0; c < ${_}; c++ ) {
		let uv = xz / ocean.sizes[ c ].x;
		let att = ${l?`waterSurfaceCascadeAttenuation( c, seaDepth )`:`1.0`};
		let lvl = max( 2.0, log2( texel * 256.0 / ocean.sizes[ c ].x ) );
		h += textureSampleLevel( oceanDisplacement, smpLinearRepeat, uv, c, lvl ).y * att;
		if ( c < 2 ) {
			let d = textureSampleLevel( oceanDerivatives, smpLinearRepeat, uv, c, lvl );
			slope += vec2f( d.x, d.y ) * att;
		}
	}

	var foam = 0.0;
${m?`	{
		let sw = shoreEvaluate( xz, seaDepth, terrainHeightAt( xz ) );
		h += sw.disp.y;
		let n = sw.nShore;
		slope += - vec2f( n.x, n.z ) / max( n.y, 0.25 );
		foam += sw.foam;
	}`:``}
${u?`	foam += shoreSimSample( xz ).x * 0.8;`:``}
	// waves only exist over water: none over dry land
${f?`	h = h * smoothstep( 0.0, 1.0, seaDepth ) - smoothstep( 0.0, -0.4, seaDepth ) * 10.0;`:``}
	var o: UnderwaterLongWaves;
	o.height = frame.seaLevel + h;
	o.slope = slope;
	o.foam = foam;
	return o;
}

fn underwaterSigT() -> vec3f { return frame.waterAbsorption + frame.waterScattering; }

// mean water level from the two longest FFT cascades (one texture binding)
fn underwaterMeanLevel( xz: vec2f ) -> f32 {
	var h = 0.0;
	for ( var c = 0; c < ${v}; c++ ) {
		h += textureSampleLevel( oceanDisplacement, smpLinearRepeat, xz / ocean.sizes[ c ].x, c, 3.0 ).y;
	}
${f?`	h *= smoothstep( 0.0, 3.0, frame.seaLevel - terrainHeightAt( xz ) );`:``}
	return frame.seaLevel + h;
}
`}),b=new n(`UwMapParams`,{origin0:[`vec2f`,new h],origin1:[`vec2f`,new h],reach:[`f32`,3]},{label:`uwMap`});b.onBeforePack=()=>{b.fields.reach.value=s&&s.amplitude?s.amplitude.value*1.5+1.2:3};let x=[b.fields.origin0,b.fields.origin1],S=t=>new e({label:t,width:X,height:X,format:`rgba16float`,usage:[`sample`,`storage`]}),C=dn.map((e,t)=>{let n=e/X,r=S(`uwWaves`+t),a=S(`uwLevel`+t);return{extent:e,texel:n,A:r,B:a,kernel:new A({label:`Underwater Light Map `+t,modules:[y,...i&&i.module?[i.module]:[]],bindings:{uwMapParams:{uniform:b},uwOutA:{storageTexture:r,access:`write`},uwOutB:{storageTexture:a,access:`write`}},workgroupSize:[8,8,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let xz = ( vec2f( gid.xy ) + 0.5 ) * ${n} + uwMapParams.origin${t};
	let lw = underwaterLongWaves( xz, ${n} );
	textureStore( uwOutA, vec2u( gid.xy ), vec4f( lw.height - frame.seaLevel, lw.slope, sat( lw.foam ) ) );
	let dk = ${i&&i.module?`causticsDetailK( xz )`:`1.0`};
	textureStore( uwOutB, vec2u( gid.xy ), vec4f( underwaterMeanLevel( xz ) - frame.seaLevel, dk, 0.0, 1.0 ) );
}
`}),origin:x[t]}}),[w,T]=C,E=new j({name:`uwMap`,deps:[t],uniforms:b,uniformName:`uwMapParams`,bindings:{uwWaves0:{texture:w.A},uwLevel0:{texture:w.B},uwWaves1:{texture:T.A},uwLevel1:{texture:T.B}},code:`
struct UwMapSample { height: f32, slope: vec2f, foam: f32, mean: f32, detailK: f32 };

fn uwReach() -> f32 { return uwMapParams.reach; }

// bilinear lookup of the baked maps at xz (near map first, then far; flat sea beyond).
// waves: map A (height, slope, foam) is only read for the full direct term
// (the direct, ambient and shadow position hooks look up the same point: the last lookup is
// remembered; one made with waves serves the calls without)
var<private> uwMemoXZ: vec2f = vec2f( 3.0e38 );
var<private> uwMemoWaves: bool = false;
var<private> uwMemo: UwMapSample;
fn uwMapLookup( xz: vec2f, waves: bool ) -> UwMapSample {
	if ( all( xz == uwMemoXZ ) && ( uwMemoWaves || ! waves ) ) { return uwMemo; }
	uwMemoXZ = xz;
	uwMemoWaves = waves;
	uwMemo = _uwMapLookup( xz, waves );
	return uwMemo;
}
fn _uwMapLookup( xz: vec2f, waves: bool ) -> UwMapSample {
	var a = vec4f( 0.0 );
	var b = vec4f( 0.0, 0.9, 0.0, 0.0 );
	let st0 = ( xz - uwMapParams.origin0 ) / ${w.texel};
	let st1 = ( xz - uwMapParams.origin1 ) / ${T.texel};
	if ( all( st0 > vec2f( 0.5 ) ) && all( st0 < vec2f( ${X}.0 - 0.5 ) ) ) {
		let uv = st0 / ${X}.0;
		if ( waves ) { a = textureSampleLevel( uwWaves0, smpLinearClamp, uv, 0.0 ); }
		b = textureSampleLevel( uwLevel0, smpLinearClamp, uv, 0.0 );
	} else if ( all( st1 > vec2f( 0.5 ) ) && all( st1 < vec2f( ${X}.0 - 0.5 ) ) ) {
		let uv = st1 / ${X}.0;
		if ( waves ) { a = textureSampleLevel( uwWaves1, smpLinearClamp, uv, 0.0 ); }
		b = textureSampleLevel( uwLevel1, smpLinearClamp, uv, 0.0 );
	}
	return UwMapSample( frame.seaLevel + a.x, a.yz, a.w, frame.seaLevel + b.x, b.y );
}
`}),ee=e=>{for(let t of C){let n=t.extent/2;t.origin.value.set(Math.floor(e.position.x/t.texel)*t.texel-n,Math.floor(e.position.z/t.texel)*t.texel-n)}for(let e of C)e.kernel.dispatch([X/8,X/8,1])},D=[t,c,E,i&&i.module,a&&a.module,o&&o.module].filter(Boolean),O=new j({name:`hook-directModulation-underwater`,deps:D,code:`
fn hookDirectModulation( P: vec3f, N: vec3f ) -> vec3f {
#if IS_WATER
	return vec3f( 1.0 );
#else
	var result = vec3f( 1.0 );
#if UNDERWATER_LIGHTING == 2
	// the pixel's footprint on the ground plane, to filter the caustics over it (screen derivatives
	// taken by shadeSurface in uniform control flow: this hook runs in its branches)
	let gdx = lightDPdx.xz;
	let gdy = lightDPdy.xz;
#endif
#if UNDERWATER_LIGHTING != 0
	// cheap reject: above anything the water reaches
	if ( P.y < frame.seaLevel + uwReach() ) {
#if UNDERWATER_LIGHTING == 2
		let lw = uwMapLookup( P.xz, true );
		let lwHeight = lw.height;
#else
		let lwHeight = uwMapLookup( P.xz, false ).mean;
#endif
		let d = max( lwHeight - P.y, 0.0 );
		if ( d > 0.0 ) {
			let under = smoothstep( 0.0, 0.08, d );
			let Ls = refract( - frame.sunDir, vec3f( 0.0, 1.0, 0.0 ), 1.0 / 1.333 );
			let mu = max( - Ls.y, 0.15 );
			let atten = exp( - ( frame.waterAbsorption + frame.waterScattering ) * d / mu );
#if UNDERWATER_LIGHTING == 2
#if REFRACTION_CLIP
			// the refraction source is half resolution and seen blurred: no dispersion
			let caust = ${i?`causticsSampleBakedMono( P, d, lw.slope, lw.foam, gdx, gdy, lw.detailK )`:`vec3f( 1.0 )`};
#else
			let caust = ${i?`causticsSampleBaked( P, d, lw.slope, lw.foam, gdx, gdy, lw.detailK )`:`vec3f( 1.0 )`};
#endif
#else
			let caust = vec3f( 1.0 );
#endif
			result = mix( vec3f( 1.0 ), atten * caust, under );
		}
	}
#endif
	let cloudShadow = ${a?`cloudsShadow( P.xz )`:`1.0`};
	// hills shadowing the island and the bay at low sun (terrain heightfield shadow; the terrain and
	// the rocks apply it in their own lighting model)
#if HILL_SHADOW_SELF
	let hill = 1.0;
#else
	let hill = ${f?`terrainSunShadowAt( P )`:`1.0`};
#endif
	return result * cloudShadow * hill;
#endif
}
`}),te=new j({name:`hook-ambientModulation-underwater`,deps:[O],code:`
fn hookAmbientModulation( P: vec3f, N: vec3f ) -> vec3f {
	var result = vec3f( 1.0 );
#if !IS_WATER
#if UNDERWATER_LIGHTING != 0
	if ( P.y < frame.seaLevel + uwReach() ) {
		// the ambient term only needs the mean water level (no shore evaluation)
		let d = max( uwMapLookup( P.xz, false ).mean - P.y, 0.0 );
		let under = smoothstep( 0.0, 0.1, d );
		// diffuse downwelling light: effective path ~1.2x depth, plus a little in-scattered blue
		let atten = exp( - ( frame.waterAbsorption + frame.waterScattering ) * d * 1.2 ) * 0.85 + vec3f( 0.0, 0.02, 0.04 ) * exp( d * -0.1 );
		result = mix( vec3f( 1.0 ), atten, under );
	}
#endif
#endif
	return result;
}
`}),k=new j({name:`hook-shadowPosition-underwater`,deps:D,code:`
fn hookShadowPosition( P: vec3f, N: vec3f, pixel: vec2f ) -> vec3f {
#if IS_WATER || UNDERWATER_LIGHTING == 0
	return P;
#else
	if ( P.y >= frame.seaLevel + uwReach() ) { return P; }
#if UNDERWATER_LIGHTING == 2
	let m = uwMapLookup( P.xz, true );
	let h = m.height;
	let n = normalize( vec3f( - m.slope.x, 1.0, - m.slope.y ) );
#else
	let h = uwMapLookup( P.xz, false ).mean;
	let n = vec3f( 0.0, 1.0, 0.0 );
#endif
	let d = h - P.y;
	if ( d <= 0.0 ) { return P; }
	let up = - refract( - frame.sunDir, n, 1.0 / 1.333 ); // toward the entry point, in the water
	let entry = P + up * ( d / max( up.y, 0.15 ) );
	let g = interleavedGradientNoise( pixel + f32( frame.frameIndex % 64u ) * 5.588238 );
	let phi = g * TWO_PI;
	let rad = sqrt( fract( g * 1.618034 + 0.31 ) ) * min( d * 0.05, 0.5 );
	return entry + vec3f( cos( phi ), 0.0, sin( phi ) ) * rad;
#endif
}
`});return p.set(`directModulation`,O),p.set(`shadowPosition`,k),p.set(`ambientModulation`,te),{helpers:y,direct:O,ambient:te,shadowPos:k,params:d,update:ee,levels:C}}var pn=class{constructor(e,t){this.renderer=e,this.surface=t,this.inputs=new Float32Array(256),this.inputBuffer=new b({label:`waterQueryInputs`,count:64,type:`vec4f`}),this.results=new b({label:`waterQueryResults`,count:64,type:`vec4f`,data:new Float32Array(256)}),this.count=1,this.cpu=new Float32Array(256),this.cpuValid=!1,this._pending=!1,this.version=0,this.resultTime=0,this.resultInputs=new Float32Array(256),this._issueInputs=new Float32Array(256),this.latency=.05,this.frameLatency=0,this.slots=new Map,this.readback=new O({byteLength:1024,ring:3,label:`waterQuery`}),this.resultsModule=new j({name:`waterQuery`,bindings:{waterQueryResults:{storage:this.results,access:`read`}},code:`
fn waterQueryResult( slot: u32 ) -> vec4f { return waterQueryResults[ slot ]; }
fn waterQueryHeightAt( slot: u32 ) -> f32 { return waterQueryResults[ slot ].x; }
fn waterQueryCameraState() -> vec4f { return waterQueryResults[ 0 ]; }
`}),this._heightModule=null,this._module=null,this.kernel=null}get module(){return this._module||=new j({name:`waterQueryAll`,deps:[this.resultsModule,this.heightModule]}),this._module}get heightModule(){if(this._heightModule)return this._heightModule;let e=this.surface,n=e.fft,r=n.cascades,i=``;for(let e=0;e<r;e++)i+=`\td += textureSampleLevel( oceanDisplacement, smpLinearRepeat, x0 / ocean.sizes[ ${e} ].x, ${e}, ${e===r-1?`2.0`:`0.0`} ).xyz * waterSurfaceCascadeAttenuation( ${e}, depth );\n`;let a=!!(e.shore&&e.terrain);return this._heightModule=new j({name:`waterQueryHeight`,deps:[t,n.module,e.attenuationModule,e.terrain&&e.terrain.module,a&&e.shore.module,e.wake&&e.wake.module],uniforms:e.params,uniformName:`waterSurface`,code:`
fn waterQueryDispAt( x0: vec2f, depth: f32 ) -> vec3f {
	var d = vec3f( 0.0 );
${i}
	d *= waterSurface.amplitude;
${a?`	d += shoreEvaluateNoNormal( x0, depth, terrainHeightAt( x0 ) ).disp;`:``}
${e.wake?`	d += wakeDisplacement( x0 );`:``}
	return d;
}

fn waterQueryHeightAtXZ( p: vec2f ) -> f32 {
	let depth = ${e.terrain?`frame.seaLevel - terrainHeightAt( p )`:`500.0`};
	var x0 = p;
	for ( var i = 0; i < 2; i++ ) {
		x0 = p - waterQueryDispAt( x0, depth ).xz;
	}
	return frame.seaLevel + waterQueryDispAt( x0, depth ).y;
}
`}),this._heightModule}heightAtNode(e){return`waterQueryHeightAtXZ( ${e} )`}_build(){let e=this.surface;this.kernel=new A({label:`Water Queries`,modules:[this.heightModule],bindings:{queryInputs:{storage:this.inputBuffer,access:`read`},queryResults:{storage:this.results,access:`read_write`}},workgroupSize:[64,1,1],code:`
@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let i = gid.x;
	if ( i >= 64u ) { return; }
	let q = queryInputs[ i ];
	let xz = q.xy;
	let h = waterQueryHeightAtXZ( xz );
	let e = 0.35;
	let hx = waterQueryHeightAtXZ( xz + vec2f( e, 0.0 ) );
	let hz = waterQueryHeightAtXZ( xz + vec2f( 0.0, e ) );
	let n = normalize( vec3f( ( h - hx ) / e, 1.0, ( h - hz ) / e ) );
	let seaFloor = ${e.terrain?`terrainHeightAt( xz )`:`-500.0`};
	queryResults[ i ] = vec4f( h, n.x, n.z, seaFloor );
}`})}setCamera(e,t){this.inputs[0]=e,this.inputs[1]=t}allocate(e,t){if(this.slots.has(e))return this.slots.get(e).start;let n=this.count;if(n+t>64)throw Error(`WaterQuery: out of slots`);return this.slots.set(e,{start:n,n:t}),this.count+=t,n}setPoint(e,t,n){this.inputs[e*4]=t,this.inputs[e*4+1]=n}get(e,t={}){let n=this.cpu;return t.height=n[e*4],t.nx=n[e*4+1],t.nz=n[e*4+2],t.floor=n[e*4+3],t}update(){if(this.kernel||this._build(),this.inputBuffer.write(this.inputs),this.kernel.dispatch(1),!this._pending){let e=_.time.value;this._issueInputs.set(this.inputs),this.readback.onData=e=>{this.cpu.set(new Float32Array(e)),this.cpuValid=!0,this._pending=!1,this.latency+=(Math.min(_.time.value-this._issued,.25)-this.latency)*.2,this.resultTime=this._issued,this.resultInputs.set(this._issueInputs),this.version++},this.readback.request(this.results)&&(this._pending=!0,this._issued=e)}}cameraState(){let e=e=>{let t=new String(e);return t.module=this.resultsModule,t},t=e(`waterQueryCameraState()`);for(let n of`xyzw`)t[n]=e(`waterQueryCameraState().${n}`);return t}},mn=20,Z=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},hn=new j({name:`breakersFresnel`,code:`
fn breakersFresnel( cosI: f32, eta: f32 ) -> f32 {
	let c = clamp( cosI, 0.0, 1.0 );
	let g2 = eta * eta - 1.0 + c * c;
	let g = sqrt( max( g2, 0.0 ) );
	let a = ( g - c ) / ( g + c );
	let b = ( c * ( g + c ) - 1.0 ) / ( c * ( g - c ) + 1.0 );
	return select( 0.5 * a * a * ( b * b + 1.0 ), 1.0, g2 < 0.0 );
}
`}),gn=class{constructor(e,{surface:r,shore:o,terrainData:s,sky:c,spray:l=null,clouds:u=null}){this.renderer=e,this.surface=r,this.shore=o,this.sky=c,this.spray=l,this.clouds=u,this.uniforms=new n(`BreakersParams`,{cameraPos:[`vec3f`,new x],spray:[`f32`,1],sheet:[`f32`,1],emitRange:[`f32`,240],amplitude:[`f32`,1],budget:[`f32`,.3]});let d=this.uniforms.fields;this.params={spray:d.spray,sheet:d.sheet,emitRange:d.emitRange},this.cameraPos=d.cameraPos;let f=performance.now(),p=_n(s);this.NS=p.count,this.spacing=p.spacing,this.stationData=p.data,this.stations=new b({label:`brkStations`,count:Math.max(1,this.NS),type:`vec4f`,data:p.data.length?p.data:new Float32Array(4)}),this.crest=new b({label:`brkCrest`,count:Math.max(1,this.NS*6),type:`vec4f`}),this.crestRead={storage:this.crest,access:`read`},this.setupMs=performance.now()-f,this.sprayShadowModule=new j({name:`breakersSprayShadow`,deps:[t],bindings:{breakersCrest:this.crestRead},code:`
fn breakersSprayShadow( p: vec3f, seedTag: f32 ) -> f32 {
	var out = 1.0;
	let idx = floor( seedTag ) - 1.0;
	if ( idx >= 0.0 && idx < ${Z(this.NS*2)} ) {
		let k = u32( idx ) * 3u;
		let c0 = breakersCrest[ k ];
		let c1 = breakersCrest[ k + 1u ];
		let c2 = breakersCrest[ k + 2u ];
		let L = frame.sunDir;
		let d2 = c2.xy;
		let Ld = dot( L.xz, d2 ); // < 0: the sun is on the sea side of the wave
		if ( c2.w > 0.5 && Ld < -0.02 ) {
			let root = c0.xyz;
			let b = c0.w;
			let H = c1.w;
			let q = clamp( b / 0.9, 0.0, 1.0 ) * ( 1.0 - smoothstep( 1.0, 1.3, b ) );
			// vertical plane through the crest (moved forward under the overhanging lip)
			let plane = root.xz + d2 * ( H * 0.8 * q * 0.6 );
			let s = dot( p.xz - plane, d2 ); // > 0: in front of it
			let tau = s / - Ld;
			let yRay = p.y + L.y * tau; // height of the ray toward the sun where it crosses the plane
			let top = root.y + 0.05;
			let shade = smoothstep( top, top - 0.4, yRay ) * smoothstep( -0.1, 0.1, s ) * smoothstep( 14.0, 6.0, s );
			out = 1.0 - shade * 0.55;
		}
	}
	return out;
}
`}),l&&(l.waveShadow=this.sprayShadowModule,!l.shoreSim&&r.shoreSim&&(l.shoreSim=r.shoreSim)),this.NS>1?(this._buildKernel(),this._buildMesh()):(console.warn(`Breakers: no beach stations found`),this.mesh=new i(new a,new T({name:`BreakerLip`,visible:!1})),this.mesh.visible=!1)}update(e){this.cameraPos.value.copy(e.position),this.surface&&this.surface.amplitude&&(this.uniforms.fields.amplitude.value=this.surface.amplitude.value),this.kernel&&this.kernel.dispatch(Math.ceil(this.NS/64)),this._budget()}_budget(){let e=this.spray;if(e&&e.head&&(this._rb||(this._rb=new O({byteLength:4,ring:3,label:`breakersHead`}),this._hist=[],this._simT=new Map),this._rb.request(e.head)&&this._simT.set(y.frame,_.time.value),this._rb.latest&&this._simT.has(this._rb.frame))){let t=new Uint32Array(this._rb.latest)[0],n=this._simT.get(this._rb.frame);for(let e of this._simT.keys())e<this._rb.frame&&this._simT.delete(e);let r=this._hist;for((!r.length||r[r.length-1].t!==n)&&r.push({head:t,t:n});r.length>2&&n-r[0].t>2.5;)r.shift();if(r.length>1){let t=r[0],n=r[r.length-1],i=n.t-t.t;if(i>1){let r=(n.head-t.head>>>0)/i,a=e.NG/2,o=this.uniforms.fields.budget,s=r>1?o.value*Math.sqrt(a/r):1;o.value=Math.min(1,Math.max(.05,o.value+(s-o.value)*.04))}}}}_buildKernel(){let e=this.surface,n=this.NS,r=e.fft,i=this.spray,a=``;for(let e=1;e<r.cascades;e++){let t=r.sizes[e],n=t/256,i=Math.max(Math.log2(.35/n)+.7,0),o=Math.min(40,t*.08),s=[0,.05,.25,.5][e]??.5;a+=`	d += textureSampleLevel( oceanDisplacement, smpLinearRepeat, p / ${Z(t)}, ${e}, ${Z(i)} ).xyz * mix( ${Z(s)} * smoothstep( 0.0, 0.6, depth ), 1.0, smoothstep( 0.0, ${Z(o)}, depth ) );\n`}let o=i?this._emitCode():``,s=`
const BRK_GRAVITY: f32 = ${Z(d)};

fn breakersFftDisp( p: vec2f, depth: f32 ) -> vec3f {
	var d = vec3f( 0.0 );
${a}	return d * breakersP.amplitude;
}

${o}

// One crest of wave m at Lagrangian point pc (station i): store the lip frame and emit spray.
fn breakersProcessCrest( i: u32, pc: vec2f, m: f32 ) {
	let ph = shorePhaseAt( pc );
	let dir = ph.dir;
	let along = ph.along;
	let ground = terrainHeightAt( pc );
	let depth = frame.seaLevel - ground;
	let A = shoreWaveAmp( m, along );
	let cr = shoreCrest( A, depth ); // ( b, H, trough, lipThrow )
	let b = cr.x;
	let env = smoothstep( 26.0, 13.0, depth ) * sat( ph.exposure * 1.4 ) * shoreP.enabled;

	// followed from before it breaks until the bore reaches the shore (the lip sheet only uses b < 1.25)
	if ( b > -0.6 && env > 0.3 && depth > 0.12 ) {
		let c = sqrt( clamp( depth, 0.3, 25.0 ) * BRK_GRAVITY );
		let lam = c * shoreP.period;
		let s0 = shoreShape( 0.0, A, depth, lam );
		let ub = 0.4 / lam;
		let s1 = shoreShape( ub, A, depth, lam );
		let fd = breakersFftDisp( pc, depth );
		let d3 = vec3f( dir.x, 0.0, dir.y );
		let root = vec3f( pc.x, frame.seaLevel, pc.y ) + d3 * ( s0.x * env ) + vec3f( 0.0, s0.y * env, 0.0 ) + fd;
		let back = vec3f( pc.x, frame.seaLevel, pc.y ) + d3 * ( s1.x * env - 0.4 ) + vec3f( 0.0, s1.y * env, 0.0 ) + fd;
		let H = cr.y * env;
		let trough = frame.seaLevel + cr.z * env + fd.y;
		// slot by wave parity (neighbouring stations agree on it), id = wave index mod 1024, + 1 (0 = none)
		let slot = u32( m - floor( m * 0.5 ) * 2.0 );
		let id = m - floor( m / 1024.0 ) * 1024.0 + 1.0;
		let k = i * 6u + slot * 3u;
		breakersCrestW[ k ] = vec4f( root, b );
		breakersCrestW[ k + 1u ] = vec4f( back, H );
		breakersCrestW[ k + 2u ] = vec4f( dir, trough, id );
${i?`		breakersEmit( i, slot, root, dir, b, H, trough, c, m, depth, shoreBore( A, depth ) );`:``}
	}
}

@compute @workgroup_size( WG_X, WG_Y, WG_Z )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let i = gid.x;
	if ( i >= ${n}u ) { return; }
	let st = breakersStations[ i ];
	let o = st.xy;
	let n = st.zw; // toward the sea
	let base = i * 6u;
	// clear both slots
	breakersCrestW[ base + 2u ] = vec4f( 0.0 );
	breakersCrestW[ base + 5u ] = vec4f( 0.0 );

	var sPrev = 0.0;
	for ( var k = 0; k < 64; k++ ) {
		let dist = f32( k ) * ${Z(2)};
		let s = shorePhaseAt( o + n * dist ).s;
		// s grows seaward: a crest (integer phase) lies between this sample and the previous one
		if ( k > 0 && floor( s ) > floor( sPrev ) ) {
			let m = floor( s );
			// secant refinement on the exact phase
			var lo = dist - ${Z(2)};
			var hi = dist;
			var sLo = sPrev;
			var sHi = s;
			var x = lo + ( m - sLo ) / max( sHi - sLo, 1e-5 ) * ${Z(2)};
			for ( var it = 0; it < 2; it++ ) {
				let sx = shorePhaseAt( o + n * x ).s;
				if ( sx < m ) {
					lo = x;
					sLo = sx;
				} else {
					hi = x;
					sHi = sx;
				}
				x = lo + ( m - sLo ) / max( sHi - sLo, 1e-5 ) * ( hi - lo );
			}
			let pc = o + n * x;
			breakersProcessCrest( i, pc, m );
		}
		sPrev = s;
	}
}
`;this.kernel=new A({label:`Surf Crests`,modules:[t,this.shore.module,e.terrain&&e.terrain.module,r.module,i&&i.module].filter(Boolean),bindings:{breakersP:{uniform:this.uniforms},breakersStations:{storage:this.stations,access:`read`},breakersCrestW:{storage:this.crest,access:`read_write`}},workgroupSize:[64,1,1],code:s})}_emitCode(){return`
struct BrkCtx {
	root: vec3f,
	d3: vec3f,
	tg: vec3f,
	Yi: f32,
	Wt: f32,
	wB: f32,
	trough: f32,
	xr: f32,
	Xi: f32,
	q: f32,
};

struct BrkPN { p: vec3f, n: vec3f };

// A point on the front of the wave, on the water surface (the same curve as ShoreWaves' profile:
// concave tube face while plunging, convex roller front of the bore), and its outward normal.
// s: 0 = crest top .. 1 = foot. Everything the breaker throws starts just outside it.
fn breakersFacePoint( C: BrkCtx, sp: f32 ) -> BrkPN {
	let up = vec3f( 0.0, 1.0, 0.0 );
	let th = sp * ${Z(Math.PI/2)};
	let ct = cos( th );
	let st = sin( th );
	let fx = mix( 1.0 - ct, st, C.wB );
	let fy = mix( 1.0 - st, ct, C.wB );
	let n = normalize( C.d3 * ( C.Yi * mix( ct, st, C.wB ) ) + up * ( C.Wt * mix( st, ct, C.wB ) + 0.02 ) );
	let p = C.root + C.d3 * ( C.Wt * fx );
	return BrkPN( vec3f( p.x, C.trough + C.Yi * fy, p.z ), n );
}

// the plunge point: in the trough ahead of the face while the tube is open; once the bore front
// has formed over it, on the lower part of that front
fn breakersPlunge( C: BrkCtx, r: f32, r2: f32 ) -> BrkPN {
	let f = breakersFacePoint( C, r2 * 0.45 + 0.55 );
	let t = C.root + C.d3 * ( C.xr + ( r - 0.5 ) * 0.5 );
	let inTrough = vec3f( t.x, C.trough + 0.03, t.z );
	let open = C.xr > C.Wt + 0.1;
	return BrkPN( select( f.p + f.n * 0.04, inTrough, open ), select( f.n, vec3f( 0.0, 1.0, 0.0 ), open ) );
}

// the leading edge of the falling lip
fn breakersTipAt( C: BrkCtx, r: f32 ) -> vec3f {
	return C.root + C.d3 * ( C.Xi * C.q * ( r * 0.12 + 0.88 ) ) - vec3f( 0.0, 1.0, 0.0 ) * ( C.Yi * C.q * C.q );
}

fn breakersAlong( C: BrkCtx, r: f32 ) -> vec3f {
	return C.tg * ( ( r - 0.5 ) * ${Z(this.spacing*1.15)} );
}

fn breakersCount( rate: f32, gain: f32, seed: u32, salt: u32 ) -> u32 {
	return u32( floor( rate * gain + sprayRand( seed, salt ) ) );
}

fn breakersEmit( i: u32, slot: u32, root: vec3f, dir: vec2f, b: f32, H: f32, trough: f32, c: f32, m: f32, depth: f32, bore: vec4f ) {
	let camFade = smoothstep( breakersP.emitRange, breakersP.emitRange * 0.35, length( root - breakersP.cameraPos ) );
	let gain = breakersP.spray * camFade * frame.dt;
	// the many sub-pixel drops and ligaments take the ring budget; the few, visible spray and mist
	// sprites always get their full rate
	let gainD = gain * breakersP.budget;
	let d3 = vec3f( dir.x, 0.0, dir.y );
	let tg = vec3f( - dir.y, 0.0, dir.x );
	let up = vec3f( 0.0, 1.0, 0.0 );
	let Hc = clamp( H, 0.15, 3.0 );
	// (the energy released goes as H^2.5, but what reads on screen saturates: bigger breakers make
	// bigger, longer-lived structures, not ever more particles)
	let E = pow( Hc, 1.7 );
	let Hb = max( bore.x, 0.0 );
	let Eb = pow( min( Hb, 2.0 ) / 0.6, 1.7 );
	let Wt = bore.y;
	let q = clamp( b / 0.9, 0.0, 1.0 );
	let Xi = H * 0.8;
	let Yi = max( root.y - trough, 0.05 );
	let seed = i * 7919u + u32( m - floor( m / 64.0 ) * 64.0 ) * 31u;
	// integer part: which crest made the particle (its wave shadow, see sprayShadow); fraction: random
	let tag = f32( i * 2u + slot + 1u );
	let offshore = max( - dot( frame.windDir, dir ), 0.0 ) * frame.windSpeed;
	let wB = bore.w;
	let xr = Xi - bore.z; // horizontal distance from the crest top
	let C = BrkCtx( root, d3, tg, Yi, Wt, wB, trough, xr, Xi, q );

	// ---- stages of the breaker (weights 0..1)
	let lipShed = smoothstep( 0.5, 0.75, b ) * ( 1.0 - smoothstep( 0.86, 0.93, b ) );
	// the splash-up is a fast burst (~0.15-0.2 s) as the lip hits the trough; its mist lingers
	let impact = smoothstep( 0.87, 0.92, b ) * ( 1.0 - smoothstep( 1.0, 1.14, b ) );
	let haze = smoothstep( 0.9, 1.0, b ) * ( 1.0 - smoothstep( 1.2, 1.5, b ) );
	let spit = smoothstep( 0.98, 1.08, b ) * ( 1.0 - smoothstep( 1.15, 1.3, b ) );
	let roller = smoothstep( 1.05, 1.3, b ) * smoothstep( 0.06, 0.25, Hb );
	let clash = roller * smoothstep( 0.1, 0.2, depth ) * smoothstep( 0.7, 0.35, depth );
	let drift = smoothstep( 9.0, 15.0, offshore ) * smoothstep( -0.4, 0.1, b ) * ( 1.0 - smoothstep( 0.75, 0.9, b ) );

	// ---- drops and ligaments (ballistic)
	let n0 = breakersCount( lipShed * 9.0 * E, gainD, seed, 1u ); // drops off the lip
	let n1 = n0 + breakersCount( lipShed * 5.0 * E, gainD, seed, 2u ); // ligaments off the lip
	let n2 = n1 + breakersCount( impact * 240.0 * E, gainD, seed, 3u ); // splash-up drops
	let n3 = n2 + breakersCount( impact * 90.0 * E, gainD, seed, 4u ); // splash-up ligaments (torn strands)
	let n4 = n3 + breakersCount( roller * 45.0 * Eb, gainD, seed, 5u ); // roller front (breaks up its silhouette)
	let n5 = n4 + breakersCount( clash * 40.0 * Eb, gainD, seed, 6u ); // bore / backwash collision
	let n6 = n5 + breakersCount( drift * 24.0 * Hc, gainD, seed, 7u ); // spindrift
	if ( n6 > 0u ) {
		let base = sprayReserve( n6 );
		for ( var j = 0u; j < n6; j++ ) {
			let ring = spraySlot( base, j );
			let h = seed + j * 13u;
			let r0 = sprayRand( h, 11u );
			let r1 = sprayRand( h, 12u );
			let r2 = sprayRand( h, 13u );
			let r3 = sprayRand( h, 14u );
			let r4 = sprayRand( h, 15u );
			let isLip = j < n1;
			let isImp = j < n3;
			let isRol = j < n4;
			let isCl = j < n5;
			let lig = ( j >= n0 && j < n1 ) || ( j >= n2 && j < n3 );
			// lip: moving with the jet (thrown forward a little faster than the wave, falling)
			let vLip = d3 * ( c * ( r2 * 0.2 + 1.05 ) ) - up * ( q * sqrt( Yi * ${Z(2*d)} ) * ( r3 * 0.3 + 0.7 ) ) + tg * ( ( r4 - 0.5 ) * 0.6 );
			// splash-up: most drops stay low, some reach ~1.3 H; thrown up and forward, out of the surface
			let pl = breakersPlunge( C, r1, r2 );
			let vUp = sqrt( Hc * ( r3 * r3 * 1.0 + 0.3 ) * ${Z(2*d)} );
			let vImp = up * vUp + pl.n * ( r4 * 1.5 ) + d3 * ( c * ( r2 * 0.6 + 0.15 ) - 0.3 ) + tg * ( ( r4 - 0.5 ) * 2.0 );
			// roller: tossed forward and up by the tumbling front (from its upper part)
			let fr = breakersFacePoint( C, r1 * r1 * 0.7 ); // mostly from the tumbling top
			let vRol = d3 * ( c * ( r2 * 0.3 + 0.95 ) ) + up * ( ( r3 * 1.6 + 0.6 ) * sqrt( Hb / 0.5 ) ) + fr.n * 0.5 + tg * ( ( r4 - 0.5 ) * 1.2 );
			// bore running into the backwash: thrown straight up from its front
			let fc = breakersFacePoint( C, r1 * 0.5 + 0.3 );
			let vCl = up * ( ( r3 * 1.6 + 0.8 ) * sqrt( Hb / 0.4 ) ) + d3 * ( r2 * 2.0 - 0.6 ) + tg * ( ( r4 - 0.5 ) * 1.5 );
			// spindrift: fine drops blown back over the crest
			let vDr = d3 * ( - ( offshore * ( r2 * 0.3 + 0.35 ) ) ) + up * ( r3 * 1.5 + 0.8 ) + tg * ( ( r4 - 0.5 ) * 0.5 );
			let p = select( select( select( select( root + up * 0.04, fc.p + fc.n * 0.03, isCl ), fr.p + fr.n * 0.03, isRol ), pl.p, isImp ), breakersTipAt( C, r1 ), isLip ) + breakersAlong( C, r0 );
			let v = select( select( select( select( vDr, vCl, isCl ), vRol, isRol ), vImp, isImp ), vLip, isLip );
			// radius (m): drops of a few mm (smaller off the roller, finest in the spindrift), ligaments ~1-2 cm
			// heavy-tailed drop sizes (many fine drops, a few big ones): r = r0 (1 - u)^-0.7
			let tail = pow( 1.0 - r4 * 0.98, -0.7 );
			let rDrop = min( select( select( select( 0.0005, 0.001, isLip ), 0.0008, isRol ), 0.001, isImp || isCl ) * tail, 0.012 );
			let rLig = 0.005 + r4 * r4 * select( 0.008, 0.016, isImp );
			let kind = select( SPRAY_DROPLET, SPRAY_LIGAMENT, lig );
			sprayWrite( ring, p, v, select( rDrop, rLig, lig ), kind, 2.5, tag + r0 * 0.999 );
		}
	}

	// ---- dense spray (clouds of drops: the white of the splash-up), a puff out of the barrel
	let c0 = breakersCount( impact * 110.0 * E, gain, seed, 21u );
	let c1 = c0 + breakersCount( spit * 10.0 * E, gain, seed, 22u );
	let c2 = c1 + breakersCount( roller * 0.6 * Eb, gain, seed, 23u ); // (rare: a row of them reads as cotton puffs)
	let c3 = c2 + breakersCount( clash * 2.0 * Eb, gain, seed, 24u );
	if ( c3 > 0u ) {
		let base = sprayReserve( c3 );
		for ( var j = 0u; j < c3; j++ ) {
			let ring = spraySlot( base, j );
			let h = seed + j * 29u;
			let r0 = sprayRand( h, 41u );
			let r1 = sprayRand( h, 42u );
			let r2 = sprayRand( h, 43u );
			let r3 = sprayRand( h, 44u );
			let isImp = j < c0;
			let isSpit = j < c1;
			let isRol = j < c2;
			// torn sheets of the splash-up (half-width): many small ones, a few big
			// (heavy-tailed: many small torn sheets, a few big ones; never a row of equal puffs)
			let sz = select( select( select( 0.05 + r2 * r2 * 0.08, sqrt( Hb / 0.5 ) * ( r2 * r2 * 0.06 + 0.03 ), isRol ), sqrt( Hc ) * ( r2 * r2 * 0.14 + 0.05 ), isSpit ), sqrt( Hc ) * ( r2 * r2 * r2 * 0.18 + 0.05 ), isImp );
			// splash-up: sheets thrown up and forward out of the plunge line, rising up to ~1.3 H and
			// falling back as curtains
			let pl = breakersPlunge( C, r1, r3 );
			let pImp = pl.p + pl.n * ( sz * 0.4 ) + up * ( r2 * Hc * 0.1 );
			let vImp = up * sqrt( Hc * ( r3 * r3 * 0.95 + 0.35 ) * ${Z(2*d)} ) + pl.n * 0.8 + d3 * ( c * ( r2 * 0.5 + 0.2 ) ) + tg * ( ( r1 - 0.5 ) * 1.2 );
			// the puff blown out of the collapsing barrel: out of the middle of the front, along the crest
			let fs = breakersFacePoint( C, r1 * 0.3 + 0.35 );
			let pSpit = fs.p + fs.n * ( sz * 0.5 );
			let vSpit = d3 * ( c * 0.7 ) + fs.n * 1.2 + tg * ( ( r1 - 0.5 ) * 4.0 );
			// the tumbling top of the roller
			let fr = breakersFacePoint( C, r1 * 0.4 );
			let pRol = fr.p + fr.n * ( sz * 0.4 );
			let vRol = d3 * ( c * 0.85 ) + up * ( r3 * 0.5 + 0.3 );
			let fc = breakersFacePoint( C, r1 * 0.5 + 0.3 );
			let pCl = fc.p + fc.n * ( sz * 0.5 );
			let vCl = up * ( ( r3 * 1.2 + 0.8 ) * sqrt( Hb / 0.4 ) ) + d3 * ( r2 - 0.3 );
			let p = select( select( select( pCl, pRol, isRol ), pSpit, isSpit ), pImp, isImp ) + breakersAlong( C, r0 );
			let v = select( select( select( vCl, vRol, isRol ), vSpit, isSpit ), vImp, isImp );
			let life = select( select( r3 * 0.3 + 0.5, 0.9, isSpit ), r3 * 0.5 + 1.0, isImp );
			sprayWrite( ring, p, v, sz, SPRAY_SPRAY, life, tag + r0 * 0.999 );
		}
	}

	// ---- mist: the fine spray that drifts off with the wind (and the air pushed by the wave)
	// (few, large, faint sprites: mist is the biggest overdraw of the spray)
	let m0 = breakersCount( haze * 5.0 * E + spit * 3.0 * E, gain, seed, 31u );
	// the lip feathers as it throws: a thin wisp torn off the crest and carried by the air (with the
	// wind; the drag toward the air velocity turns it back over the crest in an offshore wind)
	let mL = breakersCount( lipShed * 1.6 * E, gain, seed, 33u );
	// the churning top of the bore smokes: a thin haze drifting off it softens its silhouette (a bore
	// front isn't a hard white edge), some of it lingering as it drifts up the beach
	let m1 = m0 + breakersCount( roller * 4.5 * Eb, gain, seed, 32u );
	if ( mL > 0u ) {
		let base = sprayReserve( mL );
		for ( var j = 0u; j < mL; j++ ) {
			let ring = spraySlot( base, j );
			let h = seed + j * 23u;
			let r0 = sprayRand( h, 61u );
			let r1 = sprayRand( h, 62u );
			let r2 = sprayRand( h, 63u );
			let p = breakersTipAt( C, r1 * 0.4 ) + up * ( r2 * 0.1 ) + breakersAlong( C, r0 );
			let v = d3 * ( c * ( r1 * 0.2 + 0.85 ) ) + up * ( r2 * 0.8 + 0.3 );
			sprayWrite( ring, p, v, ( r2 * r2 * 0.2 + 0.1 ) * sqrt( Hc ), SPRAY_MIST, r1 * 0.8 + 0.7, tag + r0 * 0.999 );
		}
	}
	if ( m1 > 0u ) {
		let base = sprayReserve( m1 );
		for ( var j = 0u; j < m1; j++ ) {
			let ring = spraySlot( base, j );
			let h = seed + j * 17u;
			let r0 = sprayRand( h, 51u );
			let r1 = sprayRand( h, 52u );
			let r2 = sprayRand( h, 53u );
			let r3 = sprayRand( h, 54u );
			let isImp = j < m0;
			let pl = breakersPlunge( C, r1, r3 );
			let ft = breakersFacePoint( C, r1 * 0.3 );
			let p = select( ft.p + ft.n * 0.15 + up * ( r2 * r2 * Hb * 0.35 ), pl.p + pl.n * 0.2 + up * ( r2 * Hc * 0.4 ), isImp ) + breakersAlong( C, r0 );
			let v = select( d3 * ( c * ( r1 * 0.3 + 0.65 ) ) + up * ( r2 * 0.4 + 0.15 ), d3 * ( c * ( r1 * 0.3 + 0.4 ) ) + up * ( r3 * 0.9 + 0.4 ), isImp );
			let size = select( ( r3 * r3 * 0.35 + 0.18 ) * sqrt( max( Hb, 0.2 ) / 0.6 ), sqrt( Hc ) * ( r3 * 0.3 + 0.45 ), isImp );
			let life = select( r3 * r3 * 3.0 + 1.2, r3 * 1.5 + 2.5, isImp );
			sprayWrite( ring, p, v, size, SPRAY_MIST, life, tag + r0 * 0.999 );
		}
	}
}
`}_buildMesh(){let e=this.NS-1,n=e*2,r=new Float32Array(n*40*4),o=new Float32Array(n*40*3),s=new Uint32Array(n*19*6),c=0,l=0;for(let t=0;t<e;t++)for(let e=0;e<2;e++){let n=(t*2+e)*40;for(let n=0;n<2;n++)for(let i=0;i<mn;i++)r[c++]=t,r[c++]=e,r[c++]=n,r[c++]=i;for(let e=0;e<19;e++){let t=n+e,r=n+e+1,i=n+mn+e,a=n+mn+e+1;s[l++]=t,s[l++]=i,s[l++]=r,s[l++]=r,s[l++]=i,s[l++]=a}}let u=new a;u.setAttribute(`position`,new ie(o,3)),u.setAttribute(`sheetId`,new ie(r,4)),u.setIndex(new ie(s,1)),u.boundingSphere=new te(new x,1e7);let d=this.spacing,f=an(),p=new j({name:`breakersLip`,deps:[t,hn,this.sky&&this.sky.module,this.clouds&&this.clouds.module],code:`
const BRK_LACE_TILE: f32 = ${Z(nn)};
const BRK_NV: f32 = ${Z(mn)};
`}),m=new T({name:`BreakerLip`,lit:!1,transparent:!0,depthWrite:!1,depthTest:!0,side:`double`,blending:`premultiplied`,modules:[p],uniforms:{sheet:[`f32`,1]},textures:{brkLace:f},storage:{breakersCrest:this.crest},attributes:{sheetId:`vec4f`},varyings:{vLipN:`vec3f`,vLip:`vec4f`,vLipFade:`f32`},vertex:`
	let id = v.sheetId;
	let seg = u32( id.x );
	let slot = u32( id.y );
	let side = u32( id.z );
	let k = id.w;
	let st = seg + side;
	let ot = seg + ( 1u - side );
	let e = st * 6u + slot * 3u;
	let eo = ot * 6u + slot * 3u;
	let c0 = breakersCrest[ e ];
	let c1 = breakersCrest[ e + 1u ];
	let c2 = breakersCrest[ e + 2u ];
	let mOther = breakersCrest[ eo + 2u ].w;
	let bOther = breakersCrest[ eo ].w;
	// (the crests are followed until the bore reaches the shore; the sheet is gone after the plunge)
	// (port: both ends of a segment must pass the b test, else a vertex pair collapses to one side only
	// and the quad between them draws as a long sliver down to y = -1e5 where b jumps between stations)
	let valid = c2.w > 0.5 && abs( mOther - c2.w ) < 0.5 && c0.w < 1.25 && bOther < 1.25;

	let root = c0.xyz;
	let b = c0.w;
	let back = c1.xyz;
	let H = c1.w;
	let d3 = vec3f( c2.x, 0.0, c2.y );
	let trough = c2.z;
	let q = clamp( b / 0.9, 0.0, 1.35 );
	let Xi = max( H * 0.8, 0.05 );
	let Yi = max( root.y - trough, 0.05 );
	// profile parameter: k = 0, 1 on the back of the crest (-1, -0.45), then 0..1 along the curtain
	let pv = select( select( ( k - 2.0 ) / ( BRK_NV - 3.0 ), -0.45, k < 1.5 ), -1.0, k < 0.5 );
	let xl = Xi * q * max( pv, 0.0 );
	let fl = xl / Xi;
	let yl = - Yi * ( fl * fl ); // ballistic: the jet leaves the crest horizontally
	let onLip = root + d3 * xl + vec3f( 0.0, yl, 0.0 );
	let onCap = mix( root, back, max( - pv, 0.0 ) ) + vec3f( 0.0, 0.012, 0.0 );
	let P = select( onLip, onCap, pv < 0.0 );
	// outward normal of the curtain (upper surface of the lip)
	let slope = Yi * 2.0 * xl / ( Xi * Xi );
	o.vLipN = normalize( vec3f( 0.0, 1.0, 0.0 ) + d3 * slope );
	o.vLip = vec4f( pv, b, f32( st ) * ${Z(d)}, Xi * q + Yi * q * q ); // w: curtain length (m)
	// the cap fades in over the crest; the whole lip fades out once it has become whitewater
	let capA = smoothstep( -1.0, -0.1, pv );
	// once the jet has re-entered the water the curtain is gone (the splash and the roller take over)
	o.vLipFade = capA * smoothstep( 0.02, 0.12, q ) * ( 1.0 - smoothstep( 1.0, 1.2, b ) );
	v.useWorld = true;
	v.worldPos = select( vec3f( 0.0, -1e5, 0.0 ), P, valid );
	v.worldNormal = o.vLipN;
`,output:`
	let v = in.vs.vLip.x;
	let b = in.vs.vLip.y;
	let a = in.vs.vLip.z;
	let len = in.vs.vLip.w;
	let pos = in.P;
	let V = normalize( frame.cameraPos - pos );
	let Nw = normalize( in.vs.vLipN );
	let N0 = select( - Nw, Nw, in.front );
	let t = frame.time;
	// The water of the jet is stretched along the flow: streaks and ripples running down the
	// curtain (the lace pattern stretched ~8x along the jet and moving with it) in its surface
	// (normal, from the screen-space gradient of a small relief) and in its thickness
	let flowS = v * len - t * 1.1;
	// along-crest coordinate warped by low-frequency noise (three incommensurate scales, slope kept
	// below 1 so it never folds): the streak spacing drifts along the crest, no fixed period, and the
	// tiles of every pattern below never line up into a comb
	let aw = a + sin( a * 0.23 + 1.7 ) * 1.6 + sin( a * 0.61 + 4.2 ) * 0.4 + sin( a * 1.37 + 0.4 ) * 0.12;
	let sv = textureSample( brkLace, smpAnisoRepeat, vec2f( aw / 0.83, flowS / 3.0 ) );
	// and broad bands (sections of the lip thicker or thinner than others), visible from afar
	let sbv = textureSample( brkLace, smpAnisoRepeat, vec2f( aw / 2.9, flowS / 9.0 ) + vec2f( 0.37, 0.61 ) );
	let sb = sbv.z;
	let hS = sv.x * 0.02 + sv.z * 0.012;
	let dpx = dpdx( pos );
	let dpy = dpdy( pos );
	let r1 = cross( dpy, N0 );
	let r2 = cross( N0, dpx );
	let det = dot( dpx, r1 );
	let grad = ( r1 * dpdx( hS ) + r2 * dpdy( hS ) ) * sign( det );
	let N = normalize( N0 * abs( det ) - grad + N0 * 1e-9 );
	let NdV = max( dot( N, V ), 1e-3 );
	let F = breakersFresnel( NdV, 1.333 );
	let L = frame.sunDir;
	let sun = frame.sunColor * ${this.clouds?`cloudsShadow( pos.xz )`:`1.0`};

	// reflection: sky + sun glint
	let Rr = reflect( - V, N );
	let R = normalize( vec3f( Rr.x, max( Rr.y, 0.004 ), Rr.z ) );
	let refl = ${this.sky?`skyReflectionRadiance( R )`:`frame.horizonColor`};
	let Hh = normalize( L + V );
	let spec = sun * ( pow( max( dot( N, Hh ), 0.0 ), 180.0 ) * 12.0 ) * F;

	// light through the thin sheet: turquoise when backlit
	let tint = vec3f( 0.16, 0.62, 0.56 );
	let back = pow( sat( dot( - V, L ) * 0.5 + 0.5 ), 4.0 );
	// thick and deep green at the root, thin, bright and clear toward the tip, uneven along the streaks
	let thin = mix( 1.5, 0.7, v ) * ( sv.z * 0.3 + 0.8 ) * ( sb * 0.8 + 0.6 );
	let glow = ( sun * tint * ( back * 0.9 + 0.08 ) + frame.skyIrradiance * tint * 1.4 ) * thin;
	let aW = F + min( ( 1.0 - F ) * mix( 0.42, 0.16, v ) * ( sv.x * 0.5 + 0.75 ) * ( sb * 0.7 + 0.65 ), 0.85 );
	let cW = refl * F + spec + glow * ( 1.0 - F ) * 0.42;

	// The jet stays clear, glassy water while it is in the air: only its leading edge tears into
	// aerated fingers (filaments of the lace pattern stretched along the flow, merging into a
	// ragged white rim). Sections of the lip differ a little.
	let flowM = v * len - t * 1.1; // metres down the curtain, moving with the jet
	let fuv = vec2f( aw / 1.9 + 0.53, flowM / 1.8 );
	let fl = textureSample( brkLace, smpAnisoRepeat, fuv );
	let sect = fl.z; // slowly varying along the crest
	let vary = sect - 0.5 + sin( aw * 0.29 + b * 2.1 ) * 0.15;
	let reach = v + vary * 0.3;
	// slightly irregular leading edge (sections of the lip reach a little further than others)
	let tipN = sin( aw * 1.3 + t * 0.3 ) * 0.6 + sin( aw * 4.7 + 1.3 ) * 0.4;
	let edge = v + tipN * 0.03 + vary * 0.04;
	let thrown = smoothstep( 0.35, 0.8, b );
	// a thin, translucent aerated rim along the leading edge (it tears into the drops and
	// ligaments the spray system throws off it)
	let rim = smoothstep( 0.9, 0.96, edge ) * ( fl.z * 0.2 + 0.2 ) * thrown;
	// once the lip has landed the curtain is a falling mass of whitewater that dissolves (blotchy)
	// into the splash-up and the roller within a fraction of a second
	// (in streaks: white fingers run down the curtain ahead of the rest, so along a peeling crest the
	// broken section feathers into the clear one instead of ending on a vertical line)
	// (each finger its own length and brightness: the fine strands' per-cell random, gated and grouped
	// by the broad pattern so fingers cluster, merge and leave gaps instead of a regular row)
	let fing = ( sv.w * 0.55 + sv.z * 0.2 ) * ( smoothstep( 0.25, 0.75, sbv.w * 0.6 + sb * 0.4 ) * 0.8 + 0.2 ) * 0.34;
	let wh = smoothstep( ( 1.0 - v ) * 0.18 + 0.9 - fing, ( 1.0 - v ) * 0.18 + 1.0 - fing, b ); // from the tip up
	let lc = textureSample( brkLace, smpAnisoRepeat, vec2f( aw * 0.83 + 1.9, v * len - t * 1.3 ) / ( BRK_LACE_TILE * 0.8 ) );
	let blot = lc.z * 0.7 + lc.y * 0.3;
	let gone = smoothstep( 1.0, 1.25, b );
	let clumpW = smoothstep( gone - 0.12, gone + 0.12, blot );
	let clumps = sat( ( blot - gone ) * 2.5 ); // thicker inside the blotches
	// thin aerated filaments stretched down the curtain (foam of the previous wave drawn up the
	// face and thrown out with the lip), more of them toward the tip
	let fil = ( 1.0 - smoothstep( 0.02, 0.12, sv.x ) ) * smoothstep( 0.15, 0.8, v ) * ( sv.w * 0.5 + 0.25 ) * ( sb * 0.9 + 0.3 ) * thrown;
	let aer = mix( max( rim, fil ), 0.95, wh );
	// aerated water is a dense scatterer: bright from every side, glowing when backlit
	let foamLit = ( sun * ( max( dot( N, L ), 0.0 ) * 0.5 + 0.5 + back * 1.2 ) / PI + frame.skyIrradiance ) * 0.9;

	let tip = 1.0 - smoothstep( 0.93, 1.0, edge );
	let alpha = in.vs.vLipFade * tip * mat.sheet * mix( 1.0, clumpW, wh );
	let aF = aer * 0.92;
	let col = foamLit * mix( 1.0, clumps * 0.4 + 0.75, wh ) * aF + cW * ( 1.0 - aF );
	let aOut = ( aF + aW * ( 1.0 - aF ) ) * alpha;
	(*r).color = vec4f( col * alpha, aOut );
`});this.params.sheet=m.uniforms.sheet,this.material=m;let h=this.mesh=new i(u,m);h.frustumCulled=!1,h.castShadow=!1,h.receiveShadow=!1,h.renderOrder=10,h.layers.set(C.TRANSPARENT),h.name=`BreakerLips`,h.staticVelocity=!0}};function _n(e,{x0:t=-175,x1:n=195,spacing:r=.6}={}){let i=[];for(let r=t;r<=n;r+=.5){if(e.heightAt(r,12)>-.3)continue;let t=12,n=null;for(;t>-110;t-=.5)if(e.heightAt(r,t)>0){let i=t,a=t+.5;for(let t=0;t<16;t++){let t=(i+a)*.5;e.heightAt(r,t)>0?i=t:a=t}n=(i+a)*.5;break}n!==null&&i.push([r,n])}let a=[],o=[];for(let e=0;e<i.length;e++)o.length&&(Math.abs(i[e][1]-o[o.length-1][1])>3||i[e][0]-o[o.length-1][0]>1.01)&&(o.length>a.length&&(a=o),o=[]),o.push(i[e]);o.length>a.length&&(a=o);let s=a.map(e=>[e[0],e[1]]);for(let e=0;e<30;e++)s=s.map((e,t)=>t===0||t===s.length-1?e:[e[0],(s[t-1][1]+2*e[1]+s[t+1][1])*.25]);let c=[],l=0,u=0;for(let e=1;e<s.length;e++){let[t,n]=s[e-1],[i,a]=s[e],o=Math.hypot(i-t,a-n);for(;u<=l+o;){let e=(u-l)/o,s=t+(i-t)*e,d=n+(a-n)*e,f=(i-t)/o,p=(a-n)/o;c.push(s,d,-p,f),u+=r}l+=o}return{data:new Float32Array(c),count:c.length/4,spacing:r}}var vn=class{constructor(e=256){this.texture=yn(e),this.size=e,this.uniforms=new n(`SeaDetailParams`,{offset:[`vec2f`,new h],gustAmount:[`f32`,1],slickAmount:[`f32`,1],streakAmount:[`f32`,.3]});let r=this.uniforms.fields;this.gustAmount=r.gustAmount,this.slickAmount=r.slickAmount,this.streakAmount=r.streakAmount,this.offset=r.offset,this.module=new j({name:`seaDetail`,deps:[t],uniforms:this.uniforms,bindings:{seaDetailNoise:{texture:this.texture}},code:`
struct SeaDetailSample { rough: f32, gust: f32, slick: f32, streak: f32 };

// hardware bilinear, repeat-wrapped (the shared sampler: no binding of its own)
fn seaDetailLoad( uv: vec2f ) -> vec4f {
	return textureSampleLevel( seaDetailNoise, smpLinearRepeat, uv, 0.0 );
}

fn seaDetailSample( xz: vec2f ) -> SeaDetailSample {
	let p = xz - seaDetailParams.offset;

	// gusts: two octaves (~600 m and ~230 m features), the second slowly morphing
	let g1 = seaDetailLoad( p / 620.0 ).x;
	let g2 = seaDetailLoad( p / 230.0 + vec2f( frame.time * 0.0009, 0.37 ) ).y;
	let gustRaw = g1 * 0.62 + g2 * 0.38;
	let gust = sat( ( gustRaw - 0.5 ) * 2.4 * seaDetailParams.gustAmount + 0.5 );

	// wind-aligned frame, lightly domain-warped so bands meander
	let w = frame.windDir;
	let along = dot( xz, w );
	let across = dot( xz, vec2f( - w.y, w.x ) ) + ( g2 - 0.5 ) * 26.0;

	// slicks: long bands, strongest in light wind, torn apart by gusts
	let sl = seaDetailLoad( vec2f( along / 1100.0, across / 70.0 ) ).z;
	let calmWind = smoothstep( 13.0, 4.0, frame.windSpeed );
	let slick = smoothstep( 0.64, 0.76, sl ) * ( 1.0 - gust * 0.8 ) * calmWind * seaDetailParams.slickAmount;

	// windrows: thin foam lines ~10 m apart that come and go along their length
	let st = seaDetailLoad( vec2f( along / 380.0, across / 11.0 ) + vec2f( 0.13, 0.71 ) ).w;
	let breakUp = seaDetailLoad( vec2f( along / 140.0, across / 40.0 ) + vec2f( 0.51, 0.29 ) ).x;
	let freshWind = smoothstep( 6.0, 12.0, frame.windSpeed );
	let streak = smoothstep( 0.68, 0.82, st ) * smoothstep( 0.4, 0.62, breakUp ) * freshWind * seaDetailParams.streakAmount;

	// windrows show mostly as smooth lanes (surfactant and debris collect in the convergence lines
	// and damp the ripples), with only a trace of foam
	let rough = mix( 0.5, 1.5, gust ) * ( 1.0 - slick * 0.8 ) * ( 1.0 - streak / max( seaDetailParams.streakAmount, 1e-3 ) * 0.45 );
	return SeaDetailSample( rough, gust, slick, streak );
}
`})}update(e){let t=_.windDir.value,n=_.windSpeed.value*.7*e;this.offset.value.x+=t.x*n,this.offset.value.y+=t.y*n}};function yn(t){let n=new Uint16Array(t*t*4),r=[{seed:11,freq:4,oct:4},{seed:23,freq:5,oct:4},{seed:37,freq:4,oct:3},{seed:53,freq:6,oct:3}];for(let e=0;e<4;e++){let{seed:i,freq:a,oct:o}=r[e],c=mt(i),l=[];for(let e=0;e<o;e++){let t=a<<e,n=new Float32Array(t*t*2);for(let e=0;e<t*t;e++){let t=c()*Math.PI*2;n[e*2]=Math.cos(t),n[e*2+1]=Math.sin(t)}l.push({n:t,g:n})}let u=1/0,d=-1/0,f=new Float32Array(t*t);for(let e=0;e<t;e++)for(let n=0;n<t;n++){let r=0,i=1,a=0;for(let s=0;s<o;s++){let{n:o,g:c}=l[s],u=n/t*o,d=e/t*o,f=Math.floor(u),p=Math.floor(d),m=u-f,h=d-p,g=(e,t,n,r)=>{let i=(t%o+o)%o*o+(e%o+o)%o;return c[i*2]*n+c[i*2+1]*r},_=m*m*m*(m*(m*6-15)+10),v=h*h*h*(h*(h*6-15)+10),y=g(f,p,m,h),b=g(f+1,p,m-1,h),x=g(f,p+1,m,h-1),S=g(f+1,p+1,m-1,h-1),C=y+(b-y)*_+(x+(S-x)*_-(y+(b-y)*_))*v;r+=C*i,a+=i,i*=.5}r/=a,f[e*t+n]=r,u=Math.min(u,r),d=Math.max(d,r)}for(let r=0;r<t*t;r++)n[r*4+e]=s((f[r]-u)/(d-u))}return new e({label:`seaDetailNoise`,width:t,height:t,format:`rgba16float`,data:n,usage:[`sample`,`copyDst`]})}var Q=512,bn=9,xn=Q/2,Sn=511,Cn=.4,wn=Q*Cn,Tn=[1/0,6,1.8,.6],En=22,Dn=32,On=88,kn=-1.6,An=-4.4,$=e=>{let t=String(e);return/[.e]/.test(t)?t:t+`.0`},jn=class{constructor(t,{terrainGPU:r,boat:i,colliders:a=null}){this.renderer=t,this.terrain=r,this.boat=i,this.lines=i.model.lines;let o=this.kernelParams=new n(`WakeKernel`,{origin:[`vec2f`,new h],prev:[`vec2f`,new h],center:[`vec2f`,new h],boatPos:[`vec2f`,new h],boatRot:[`vec2f`,new h(1,0)],dead:[`vec2f`,new h(.03,.08)],trim:[`vec3f`,new x],reset:[`f32`,1],pileBox:[`vec4f`,new m(0,0,1,1)],dt:[`f32`,1/60],amount:[`f32`,0],source:[`f32`,1],wash:[`f32`,0],bow:[`f32`,0],speed:[`f32`,0],washW:[`f32`,.6],boil:[`f32`,1.2],visc:[`f32`,.006],dyn:[`f32`,0],hollow:[`f32`,1],hollowK:[`f32`,0],amplitude:[`f32`,1],foamGain:[`f32`,.35],aerGain:[`f32`,1],aerOut:[`f32`,.3],nearRate:[`f32`,1]},{label:`wake kernel params`}),s=this.readerParams=new n(`WakeParams`,{center:`vec2f`,boatPos:`vec2f`,boatRot:`vec2f`,dead:`vec2f`,amount:`f32`,amplitude:`f32`,aerOut:`f32`},{label:`wake params`});for(let e of s.order)s.fields[e]=o.fields[e];let c=o.fields;this.uOrigin=c.origin,this.uPrev=c.prev,this.uReset=c.reset,this.uDt=c.dt,this.uCenter=c.center,this.uAmount=c.amount,this.uBoatPos=c.boatPos,this.uBoatRot=c.boatRot,this.uTrim=c.trim,this.uSource=c.source,this.uWash=c.wash,this.uBow=c.bow,this.uSpeed=c.speed,this.uWashW=c.washW,this.uBoil=c.boil,this.uVisc=c.visc,this.uDyn=c.dyn,this.dynamicPressure=.35,this.uHollow=c.hollow,this.uHollowK=c.hollowK,this.amplitude=c.amplitude,this.foamGain=c.foamGain,this.sourceGain=.72,this.state=new b({label:`wakeState`,count:Q*Q,type:`vec4f`}),this.scratch=new b({label:`wakeScratch`,count:Q*Q,type:`vec4f`}),this.spec=new b({label:`wakeSpectrum`,count:Q*Q,type:`vec4f`}),this.aerA=new b({label:`wakeAer`,count:Q*Q,type:`f32`}),this.aerB=new b({label:`wakeAerNext`,count:Q*Q,type:`f32`}),this.aerGain=c.aerGain,this.aerOut=c.aerOut,this.display=new e({label:`wakeDisplay`,width:Q,height:Q,format:`rgba16float`,usage:[`sample`,`storage`],sampler:`linearRepeat`}),this.aerTex=new e({label:`wakeAeration`,width:Q,height:Q,format:`rgba16float`,usage:[`sample`,`storage`],sampler:`nearestRepeat`}),this.nearBuf=new b({label:`wakeNearMean`,count:2816,type:`f32`}),this.nearTex=new e({label:`wakeNearField`,width:Dn,height:On,format:`rgba16float`,usage:[`sample`,`storage`],sampler:`nearestClamp`}),this.uNearRate=c.nearRate,this.uDead=c.dead,this._bakeHull(),this._bakePiles(a),this._buildKernels(),this._buildReaders(),this.center=new h,this.hasWindow=!1,this.sleeping=!0,this.idleTime=1e9,this.stepCount=0,this.primed=!1,this.settleTime=40}_bakeHull(){let t=this.lines,n=1.9,r=t.zAft-.8,i=t.wlEnd+.8,a=.55,o=new Uint16Array(2688);for(let e=0;e<112;e++)for(let s=0;s<24;s++){let c=(s+.5)/24*n,l=r+(e+.5)/112*(i-r),d=0,f=0;for(let e=-3;e<=3;e++)for(let n=-3;n<=3;n++){let r=e/3*a,i=n/3*a,o=Math.exp(-(r*r+i*i)/(a*a*.4)),s=t.bottomAt(c+r,l+i);d+=o*(Number.isFinite(s)?Math.max(0,-s):0),f+=o}o[e*24+s]=u.toHalfFloat(s===23||e===0||e===111?0:d/f)}this.hullTex=new e({label:`wakeHull`,width:24,height:112,format:`r16float`,data:o,sampler:`linearClamp`}),this.hullBox={X1:n,Z0:r,Z1:i}}_bakePiles(t){let n=t?t.cylinders.filter(e=>e.tag===`pile`&&e.yMin<-.1&&e.yMax>.2):[],r=0,i=0,a=1,o=1;n.length&&(r=Math.min(...n.map(e=>e.x-e.radius))-1,a=Math.max(...n.map(e=>e.x+e.radius))+1,i=Math.min(...n.map(e=>e.z-e.radius))-1,o=Math.max(...n.map(e=>e.z+e.radius))+1);let s=Math.max(.1,(a-r)/2048,(o-i)/2048),c=Math.max(2,Math.ceil((a-r)/s)),l=Math.max(2,Math.ceil((o-i)/s)),d=new Float32Array(c*l);for(let e of n){let t=Math.floor((e.x-e.radius-r)/s),n=Math.ceil((e.x+e.radius-r)/s),a=Math.floor((e.z-e.radius-i)/s),o=Math.ceil((e.z+e.radius-i)/s);for(let u=Math.max(0,a);u<=Math.min(l-1,o);u++)for(let a=Math.max(0,t);a<=Math.min(c-1,n);a++){let t=0;for(let n=0;n<4;n++)for(let o=0;o<4;o++){let c=r+(a+(n+.5)/4)*s,l=i+(u+(o+.5)/4)*s;(c-e.x)**2+(l-e.z)**2<e.radius*e.radius&&t++}d[u*c+a]=Math.min(1,d[u*c+a]+t/16)}}let f=Math.max(1,Math.round(Cn/s/2)),p=new Uint16Array(c*l);for(let e=0;e<l;e++)for(let t=0;t<c;t++){let n=0,r=0;for(let i=-f;i<f;i++)for(let a=-f;a<f;a++){let o=t+a,s=e+i;o>=0&&s>=0&&o<c&&s<l&&(n+=d[s*c+o]),r++}p[e*c+t]=u.toHalfFloat(n/r)}this.pileTex=new e({label:`wakePiles`,width:c,height:l,format:`r16float`,data:p,sampler:`linearClamp`}),this.pileCount=n.length,this.uPileBox=this.kernelParams.fields.pileBox,this.uPileBox.value.set(r,i,a-r,o-i)}_buildKernels(){let e=this.hullBox,n=this.lines;this.commonModule=new j({name:`wakeCommon`,deps:[t],code:`
const WAKE_N: u32 = ${Q}u;
const WAKE_HALF: u32 = ${xn}u;
const WAKE_MASK: u32 = ${Sn}u;
const WAKE_CELL: f32 = ${$(Cn)};
const WAKE_SIZE: f32 = ${$(wn)};
const WAKE_TW: u32 = ${Dn}u;
const WAKE_TH: u32 = ${On}u;

// integer lattice hash -> [0, 1), smooth value noise
fn wakeHash( ix: i32, iy: i32 ) -> f32 {
	var v = ( u32( ix ) * 0x8da6b343u ) ^ ( u32( iy ) * 0xd8163841u );
	v = ( v ^ ( v >> 13u ) ) * 0x5bd1e995u;
	v = v ^ ( v >> 15u );
	return f32( v >> 8u ) * ( 1.0 / 16777216.0 );
}

fn wakeNoise( q: vec2f ) -> f32 {
	let i = floor( q );
	let fr = fract( q );
	let u = fr * fr * ( 3.0 - 2.0 * fr );
	let ix = i32( i.x ); let iy = i32( i.y );
	let a = wakeHash( ix, iy ); let b = wakeHash( ix + 1, iy );
	let c = wakeHash( ix, iy + 1 ); let d = wakeHash( ix + 1, iy + 1 );
	return mix( mix( a, b, u.x ), mix( c, d, u.x ), u.y );
}
`});let r=new j({name:`wakeSim`,deps:[this.commonModule,this.terrain.module],uniforms:this.kernelParams,uniformName:`wk`,bindings:{wakeState:{storage:this.state,access:`read_write`},wakeScratch:{storage:this.scratch,access:`read_write`},wakeSpec:{storage:this.spec,access:`read_write`},wakeAerA:{storage:this.aerA,access:`read_write`},wakeAerB:{storage:this.aerB,access:`read_write`},wakeHullTex:{texture:this.hullTex}},code:`
const WAKE_LOG2N: u32 = ${bn}u;

fn wakeBrev( v: u32 ) -> u32 { return reverseBits( v ) >> ( 32u - WAKE_LOG2N ); }

// toroidal texel -> world cell index in the window starting at o
fn wakeWorldIndex( i: i32, o: i32 ) -> i32 { return o + ( ( i - o ) & i32( WAKE_MASK ) ); }
fn wakeInWindow( I: i32, J: i32, o: vec2f ) -> bool {
	return I >= i32( o.x ) && I < i32( o.x ) + i32( WAKE_N ) && J >= i32( o.y ) && J < i32( o.y ) + i32( WAKE_N );
}

// state of texel (c, r) if it held the same world cell last step, else zero
fn wakeLoadState( c: u32, r: u32 ) -> vec4f {
	let I = wakeWorldIndex( i32( c ), i32( wk.origin.x ) );
	let J = wakeWorldIndex( i32( r ), i32( wk.origin.y ) );
	let keep = wakeInWindow( I, J, wk.prev ) && wk.reset < 0.5;
	return select( vec4f( 0.0 ), wakeState[ r * WAKE_N + c ], keep );
}

fn wakeLoadAer( c: u32, r: u32 ) -> f32 {
	let I = wakeWorldIndex( i32( c ), i32( wk.origin.x ) );
	let J = wakeWorldIndex( i32( r ), i32( wk.origin.y ) );
	let keep = wakeInWindow( I, J, wk.prev ) && wk.reset < 0.5;
	return select( 0.0, wakeAerA[ r * WAKE_N + c ], keep );
}

fn wakeCellPos( c: u32, r: u32 ) -> vec2f {
	let I = wakeWorldIndex( i32( c ), i32( wk.origin.x ) );
	let J = wakeWorldIndex( i32( r ), i32( wk.origin.y ) );
	return vec2f( f32( I ) + 0.5, f32( J ) + 0.5 ) * WAKE_CELL;
}

// sqrt of the blend weights of the four operators (deep, 6, 1.8, 0.6 m) for local depth d:
// the two levels bracketing d share the weight (fitted for <= 5 % phase-speed error over
// 1-100 m wavelengths down to 0.5 m depth); below 0.6 m the shallowest one fades out
fn wakeDepthWeights( d: f32 ) -> vec4f {
	let t0 = 1.0 - exp( ( d - 6.0 ) / - 9.0 );
	let t1 = pow( sat( ( d - 1.8 ) / 4.2 ), 0.8 );
	let t2 = pow( sat( ( d - 0.6 ) / 1.2 ), 0.85 );
	let w0 = select( 0.0, t0, d > 6.0 );
	let w1 = select( select( 0.0, t1, d > 1.8 ), 1.0 - t0, d > 6.0 );
	let w2 = select( select( select( 0.0, t2, d > 0.6 ), 1.0 - t1, d > 1.8 ), 0.0, d > 6.0 );
	let w3 = select( select( sat( d / 0.6 ), 1.0 - t2, d > 0.6 ), 0.0, d > 1.8 );
	return sqrt( vec4f( w0, w1, w2, w3 ) );
}

// hull immersion (m) at boat-frame (x, z): design immersion + scheduled heave / trim
fn wakeImmersionAt( x: f32, z: f32 ) -> f32 {
	let huv = vec2f( abs( x ) / ${$(e.X1)}, ( z - ${$(e.Z0)} ) / ${$(e.Z1-e.Z0)} );
	let D = textureSampleLevel( wakeHullTex, smpLinearClamp, huv, 0.0 ).x;
	return max( D + wk.trim.x + wk.trim.y * x + wk.trim.z * z, 0.0 ) * smoothstep( 0.0, 0.04, D );
}

// radix-2 DIT butterflies (bit-reversed in, natural order out); dir = -1 forward, +1 inverse
// (unnormalized): twiddle and pair index of thread t in stage s
fn wakeTwiddle( t: u32, s: u32, dir: f32 ) -> vec2f {
	let half = 1u << s;
	let pos = t & ( half - 1u );
	let ang = f32( pos ) * ( dir * PI / f32( half ) );
	return vec2f( cos( ang ), sin( ang ) );
}
fn wakeStageIndex( t: u32, s: u32 ) -> u32 {
	let half = 1u << s;
	return ( ( t >> s ) << ( s + 1u ) ) | ( t & ( half - 1u ) );
}
fn wakeCmul( b: vec4f, w: vec2f ) -> vec4f {
	return vec4f( b.x * w.x - b.y * w.y, b.x * w.y + b.y * w.x, b.z * w.x - b.w * w.y, b.z * w.y + b.w * w.x );
}
`}),i=(e,t,n)=>`
	for ( var s = 0u; s < WAKE_LOG2N; s++ ) {
		let half = 1u << s;
		let i0 = wakeStageIndex( t, s );
		let w = wakeTwiddle( t, s, ${$(n)} );
${t.map(t=>`		{
			let i = i0 + ${t}u;
			let j = i + half;
			let a = ${e}[ i ];
			let bw = wakeCmul( ${e}[ j ], w );
			${e}[ i ] = a + bw;
			${e}[ j ] = a - bw;
		}
`).join(``)}		workgroupBarrier();
	}
`,a=`
fn wakeCell( col: u32, row: u32 ) -> vec4f {
	let dt = wk.dt;
	let idx = row * WAKE_N + col;
	let p = wakeCellPos( col, row );
	let s = wakeLoadState( col, row );
	let cL = ( col + WAKE_MASK ) & WAKE_MASK; let cR = ( col + 1u ) & WAKE_MASK;
	let rD = ( row + WAKE_MASK ) & WAKE_MASK; let rU = ( row + 1u ) & WAKE_MASK;
	let sL = wakeLoadState( cL, row ); let sR = wakeLoadState( cR, row );
	let sD = wakeLoadState( col, rD ); let sU = wakeLoadState( col, rU );

	let d = frame.seaLevel - terrainHeightAt( p );

	// boat frame of the cell
	let rel = p - wk.boatPos;
	let cs = wk.boatRot.x; let sn = wk.boatRot.y;
	let bx = rel.x * cs - rel.y * sn;
	let bz = rel.x * sn + rel.y * cs;
	// hull pressure head (m): hydrostatic (immersion, with the speed-scheduled trim) and a
	// dynamic part where the hull enters the water: ~ K U^2/2g times the rise of the bottom
	let e = 0.7;
	let Ph = wakeImmersionAt( bx, bz );
	let entry = max( ( wakeImmersionAt( bx, bz - e ) - wakeImmersionAt( bx, bz + e ) ) / ( 2.0 * e ), 0.0 );
	// transom stern at speed: the flow separates at the transom and leaves a hollow behind it
	// (then the rooster tail and the quarter waves)
	let aft = ${$(n.zAft)} - bz;
	let hollow = wakeImmersionAt( bx, ${$(n.zAft+.25)} ) * exp( - max( aft, 0.0 ) / wk.hollow ) * smoothstep( - 0.3, 0.3, aft );
	let P = ( max( Ph, hollow * wk.hollowK ) + entry * wk.dyn ) * wk.source;

	// on a (re)start the water under the hull is already displaced: no transient
	let h = select( s.x, - P, wk.reset > 0.5 );
	let w = s.y;

	let gx = ( sR.x - sL.x ) / ( 2.0 * WAKE_CELL ); let gz = ( sU.x - sD.x ) / ( 2.0 * WAKE_CELL );
	let slope = length( vec2f( gx, gz ) );

	// obstacles: dry land, pier piles
	let puv = ( p - wk.pileBox.xy ) / wk.pileBox.zw;
	let pileIn = select( 0.0, 1.0, puv.x > 0.0 && puv.x < 1.0 && puv.y > 0.0 && puv.y < 1.0 );
	let pile = textureSampleLevel( wakePileTex, smpLinearClamp, puv, 0.0 ).x * pileIn;
	let wet = smoothstep( 0.0, 0.05, d );
	let keep = wet * sat( 1.0 - pile * 2.5 );

	// breaking: steep crests (deep water) and depth-limited (surf zone); free waves only, the
	// forced depression under the hull is steep but does not break
	let brk = sat( ( slope - 0.2 ) / 0.2 ) * ( 1.0 - smoothstep( 0.0, 0.03, P ) );
	let surf = sat( ( h - d * 0.42 ) / max( d * 0.3, 0.03 ) ) * wet;
	let turb = s.w;

	// propeller wash / transom wake (boat frame): widens behind the transom, streaky
	// (lateral noise that changes as the boat moves on) and patchy
	let time = frame.time;
	let behind = ${$(n.zAft)} - bz;
	let washW = max( behind, 0.0 ) * 0.1 + wk.washW;
	let inWash = smoothstep( - 0.6, 0.3, behind ) * smoothstep( 7.0, 1.5, behind ) * smoothstep( washW, washW * 0.3, abs( bx ) );
	let streak = wakeNoise( vec2f( bx * 1.7, time * 0.9 ) );
	let patchN = wakeNoise( p * 0.45 + time * 0.13 );
	// churning white right behind the transom (the propeller race), streaks and patches further aft
	let race = smoothstep( 7.0, 0.0, behind ) * 0.9;
	// streaks: noise stretched along the track (fixed in the water), deposited with the wash so
	// the band is laid down as long ragged streaks, not a uniform ribbon
	let along = p.x * sn + p.y * cs; let across = p.x * cs - p.y * sn;
	let streaks = wakeNoise( vec2f( along * 0.12, across * 0.9 ) ) * 0.7 + wakeNoise( vec2f( along * 0.3, across * 1.9 ) + 5.3 ) * 0.3;
	let mottle = clamp( ( streaks - 0.5 ) * 3.2, - 0.85, 0.85 ) + 1.0;
	let washGen = inWash * wk.wash * ( wk.speed + 1.5 ) * ( streak * patchN * 0.6 + race + 0.08 ) * mix( mottle, 1.0, smoothstep( 3.0, 0.0, behind ) * 0.7 );

	// bow: the spray thrown off the forward hull falls back in a band just outside the
	// waterline (up to ~1.3 m out), where the bow wave rolls away from the hull
	let outside = 1.0 - smoothstep( 0.0, 0.03, Ph );
	let nearHull = smoothstep( 0.0, 0.03, wakeImmersionAt( max( abs( bx ) - 0.9, 0.0 ), bz ) );
	let bowBand = outside * nearHull * smoothstep( - 0.5, 1.2, bz ) * smoothstep( 4.2, 3.2, bz );
	let bowGen = bowBand * wk.bow * ( wk.speed + 1.0 ) * ( wakeNoise( vec2f( bz * 1.5, time * 3.0 ) ) * 1.4 + 0.1 ) * 0.35;

	// Dissipation is a turbulent eddy viscosity acting on w in flux form: it conserves mass
	// exactly, damps short (breaking, choppy) waves ~k^2 and leaves the refilling flow behind
	// the hull alone. Breaking crests and the surf feed the turbulence; the turbulent wash
	// also stirs the surface (boils).
	let nuC = min( turb * 0.6, 1.0 ) + wk.visc;
	let flux = ( ( nuC + min( sL.w * 0.6, 1.0 ) + wk.visc ) * ( sL.y - w )
		+ ( nuC + min( sR.w * 0.6, 1.0 ) + wk.visc ) * ( sR.y - w )
		+ ( nuC + min( sD.w * 0.6, 1.0 ) + wk.visc ) * ( sD.y - w )
		+ ( nuC + min( sU.w * 0.6, 1.0 ) + wk.visc ) * ( sU.y - w ) ) * ( 0.5 / ( WAKE_CELL * WAKE_CELL ) );
	// boils: Laplacian of (turbulence x noise), so the stirring sums to zero (conserves mass)
	var boil = 0.0;
	if ( turb + sL.w + sR.w + sD.w + sU.w > 0.02 ) {
		let drift = vec2f( time * 0.5, time * - 0.35 );
		let c0 = ( wakeNoise( p * 0.45 + drift ) - 0.5 ) * min( turb, 1.5 );
		boil = ( wakeNoise( ( p - vec2f( WAKE_CELL, 0.0 ) ) * 0.45 + drift ) - 0.5 ) * min( sL.w, 1.5 )
			+ ( wakeNoise( ( p + vec2f( WAKE_CELL, 0.0 ) ) * 0.45 + drift ) - 0.5 ) * min( sR.w, 1.5 )
			+ ( wakeNoise( ( p - vec2f( 0.0, WAKE_CELL ) ) * 0.45 + drift ) - 0.5 ) * min( sD.w, 1.5 )
			+ ( wakeNoise( ( p + vec2f( 0.0, WAKE_CELL ) ) * 0.45 + drift ) - 0.5 ) * min( sU.w, 1.5 )
			- c0 * 4.0;
	}
	let w1 = ( w + flux * dt + boil * ( dt * wk.boil ) ) * exp( dt * - 0.006 ) * keep;

	// foam: thick foam thins quickly (bubbles rise and burst), the lace lingers
	let lapF = ( sL.z + sR.z + sD.z + sU.z - s.z * 4.0 ) / ( WAKE_CELL * WAKE_CELL );
	// foam streaks widen: molecular-ish spreading plus turbulent mixing in the wash
	let f0 = max( s.z + lapF * min( dt * ( turb * 0.3 + 0.04 ), 0.03 ), 0.0 );
	let gen = ( washGen + bowGen + brk * 3.0 + surf * 4.0 ) * wk.foamGain;
	// the lace breaks up as it ages: it lingers in some patches and streaks and clears fast in
	// others (a fixed noise in the water: the pattern stays put while the foam thins)
	let breakup = wakeNoise( p * 0.17 + vec2f( 13.1, 7.3 ) ) * 0.65 + wakeNoise( p * 0.55 + vec2f( 3.7, 1.9 ) ) * 0.35;
	let clr = smoothstep( 0.3, 0.72, breakup ) * 2.6 + 0.2;
	let foam = min( f0 * exp( - dt * ( f0 * f0 * 0.6 + clr / 35.0 ) ) + gen * dt, 3.0 );
	let turb1 = min( turb * exp( dt * ( - 1.0 / 6.0 ) ) + ( inWash * wk.wash * ( wk.speed + 1.5 ) * 0.5 + brk * 4.0 + surf * 6.0 ) * dt, 3.0 );

	// aeration (0..~3): injected broadly by the race (not only where the surface foam is), by
	// breaking and the surf; mixed sideways by the turbulence; the bubbles rise out over ~25 s
	let aC = wakeLoadAer( col, row );
	let lapA = wakeLoadAer( cL, row ) + wakeLoadAer( cR, row ) + wakeLoadAer( col, rD ) + wakeLoadAer( col, rU ) - aC * 4.0;
	let a0 = max( aC + lapA * min( ( turb * 0.35 + 0.07 ) * dt / ( WAKE_CELL * WAKE_CELL ), 0.2 ), 0.0 );
	// the bubble cloud is wider than the white race and its edge wanders (soft, irregular)
	let wA = washW * ( wakeNoise( p * 0.22 + time * 0.05 ) * 0.8 + 0.8 );
	let aerBand = smoothstep( - 0.6, 0.3, behind ) * smoothstep( 9.0, 2.0, behind ) * smoothstep( wA, wA * 0.2, abs( bx ) );
	let aerGen = ( aerBand * wk.wash * ( wk.speed + 1.5 ) * ( ( race * 1.2 + 0.15 ) * ( patchN * 1.3 + streak * 0.5 + 0.1 ) )
		* ( mottle * mottle * 0.55 ) + bowGen * 0.6 + brk * 1.5 + surf * 2.0 ) * wk.aerGain;
	// bubbles rise out over ~25 s, faster in some patches (mottled as it ages)
	let rise = smoothstep( 0.25, 0.75, breakup * 0.6 + patchN * 0.4 ) * 1.3 + 0.45;
	let aer = min( a0 * exp( - dt * ( a0 * 0.06 + rise / 25.0 ) ) + aerGen * dt, 3.0 ) * wet;
	wakeAerB[ idx ] = aer;
	textureStore( wakeAerOut, vec2u( col, row ), vec4f( aer, 0.0, 0.0, 0.0 ) );

	wakeScratch[ idx ] = vec4f( h, w1, foam, turb1 );
	// the free surface is h (pushed down under the hull, the hollow behind the transom)
	textureStore( wakeDisplayOut, vec2u( col, row ), vec4f( h, gx, gz, foam ) );

	return wakeDepthWeights( d ) * ( h + P );
}
`;this.rowKernel=new A({label:`Wake Rows`,modules:[r],bindings:{wakePileTex:{texture:this.pileTex},wakeDisplayOut:{storageTexture:this.display,access:`write`},wakeAerOut:{storageTexture:this.aerTex,access:`write`}},workgroupSize:[xn,1,1],code:a+`
var<workgroup> shRow: array<vec4f, ${Q}>;

@compute @workgroup_size( WG_X, 1, 1 )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let t = lid.x;
	let row = wid.x;
	for ( var e = 0u; e < 2u; e++ ) {
		let col = t + e * WAKE_HALF;
		shRow[ wakeBrev( col ) ] = wakeCell( col, row );
	}
	workgroupBarrier();
${i(`shRow`,[0],-1)}
	for ( var e = 0u; e < 2u; e++ ) {
		let col = t + e * WAKE_HALF;
		wakeSpec[ row * WAKE_N + col ] = shRow[ col ];
	}
}
`});let o=2*Math.PI/wn,s=1/(Q*Q),c=Tn.map(e=>(e===1/0?`k`:`k * tanh( min( k * ${$(e)}, 12.0 ) )`)+` * ${$(s)}`);this.colKernel=new A({label:`Wake Columns`,modules:[r],bindings:{wakeDisplayTex:{texture:this.display},wakeNearBuf:{storage:this.nearBuf,access:`read_write`},wakeNearOut:{storageTexture:this.nearTex,access:`write`}},workgroupSize:[xn,1,1],code:`
var<workgroup> shCol: array<vec4f, ${Q*2}>;

// Z = FFT(a) + i FFT(b) for each packed pair of real fields (a, b) = (s_i u, s_j u);
// Y = L_i FFT(a) + i L_j FFT(b) = Z (L_i + L_j) / 2 + conj( Z(-k) ) (L_i - L_j) / 2
fn wakeApply( Z: vec4f, Zm: vec4f, p: vec2f, m: vec2f ) -> vec4f {
	return vec4f( Z.x * p.x + Zm.x * m.x, Z.y * p.x - Zm.y * m.x, Z.z * p.y + Zm.z * m.y, Z.w * p.y - Zm.w * m.y );
}

@compute @workgroup_size( WG_X, 1, 1 )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let t = lid.x;
	let wg = wid.x;
	if ( wg <= WAKE_HALF ) {
		let cA = wg;
		let cB = ( WAKE_N - wg ) & WAKE_MASK;
		for ( var e = 0u; e < 2u; e++ ) {
			let r = t + e * WAKE_HALF;
			let rb = wakeBrev( r );
			shCol[ rb ] = wakeSpec[ r * WAKE_N + cA ];
			shCol[ rb + WAKE_N ] = wakeSpec[ r * WAKE_N + cB ];
		}
		workgroupBarrier();
${i(`shCol`,[0,Q],-1)}
		let fx = f32( select( i32( cA ) - i32( WAKE_N ), i32( cA ), cA < WAKE_HALF ) ) * ${$(o)};
		var outs: array<vec4f, 4>;
		for ( var e = 0u; e < 2u; e++ ) {
			let r = t + e * WAKE_HALF;
			let rm = ( WAKE_N - r ) & WAKE_MASK;
			let fz = f32( select( i32( r ) - i32( WAKE_N ), i32( r ), r < WAKE_HALF ) ) * ${$(o)};
			let k = length( vec2f( fx, fz ) );
			let L0 = ${c[0]}; let L1 = ${c[1]}; let L2 = ${c[2]}; let L3 = ${c[3]};
			let p = vec2f( L0 + L1, L2 + L3 ) * 0.5;
			let m = vec2f( L0 - L1, L2 - L3 ) * 0.5;
			outs[ e * 2u ] = wakeApply( shCol[ r ], shCol[ rm + WAKE_N ], p, m );
			outs[ e * 2u + 1u ] = wakeApply( shCol[ r + WAKE_N ], shCol[ rm ], p, m );
		}
		workgroupBarrier();
		for ( var e = 0u; e < 2u; e++ ) {
			let rb = wakeBrev( t + e * WAKE_HALF );
			shCol[ rb ] = outs[ e * 2u ];
			shCol[ rb + WAKE_N ] = outs[ e * 2u + 1u ];
		}
		workgroupBarrier();
${i(`shCol`,[0,Q],1)}
		for ( var e = 0u; e < 2u; e++ ) {
			let r = t + e * WAKE_HALF;
			wakeSpec[ r * WAKE_N + cA ] = shCol[ r ];
			if ( cB != cA ) {
				wakeSpec[ r * WAKE_N + cB ] = shCol[ r + WAKE_N ];
			}
		}
	} else if ( wg <= WAKE_HALF + ${Math.ceil(2816/xn)}u ) {
		// near-field template (spare workgroups): running mean of the wake height at
		// boat-frame points
		let k = ( wg - ( WAKE_HALF + 1u ) ) * WAKE_HALF + t;
		if ( k < WAKE_TW * WAKE_TH ) {
			let tx = k % WAKE_TW; let tz = k / WAKE_TW;
			let bx = ( f32( tx ) + 0.5 ) * ${$(3.2/Dn)} + ${$(kn)};
			let bz = ( f32( tz ) + 0.5 ) * ${$(8.8/On)} + ${$(An)};
			let cs = wk.boatRot.x; let sn = wk.boatRot.y;
			let pw = wk.boatPos + vec2f( bx * cs + bz * sn, bz * cs - bx * sn );
			let eta = textureSampleLevel( wakeDisplayTex, smpLinearRepeat, pw / WAKE_SIZE, 0.0 ).x;
			let prev = wakeNearBuf[ k ];
			let mean = prev + ( eta - prev ) * wk.nearRate;
			wakeNearBuf[ k ] = mean;
			let border = tx == 0u || tx == WAKE_TW - 1u || tz == 0u || tz == WAKE_TH - 1u;
			let D = textureSampleLevel( wakeHullTex, smpLinearClamp, vec2f( abs( bx ) / ${$(e.X1)}, ( bz - ${$(e.Z0)} ) / ${$(e.Z1-e.Z0)} ), 0.0 ).x;
			let m = select( smoothstep( 0.0, 0.03, D ), 0.0, border );
			textureStore( wakeNearOut, vec2u( tx, tz ), vec4f( mean, m, 0.0, 0.0 ) );
		}
	}
}
`}),this.invKernel=new A({label:`Wake Inverse`,modules:[r],workgroupSize:[xn,1,1],code:`
var<workgroup> shRow: array<vec4f, ${Q}>;

@compute @workgroup_size( WG_X, 1, 1 )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let t = lid.x;
	let row = wid.x;
	let dt = wk.dt;
	for ( var e = 0u; e < 2u; e++ ) {
		let col = t + e * WAKE_HALF;
		shRow[ wakeBrev( col ) ] = wakeSpec[ row * WAKE_N + col ];
	}
	workgroupBarrier();
${i(`shRow`,[0],1)}
	let rl = f32( ( i32( row ) - i32( wk.origin.y ) ) & i32( WAKE_MASK ) ) + 0.5;
	let ez = min( rl, f32( WAKE_N ) - rl );
	for ( var e = 0u; e < 2u; e++ ) {
		let col = t + e * WAKE_HALF;
		let idx = row * WAKE_N + col;
		let Y = shRow[ col ];
		let sc = wakeScratch[ idx ];
		let p = wakeCellPos( col, row );
		let d = frame.seaLevel - terrainHeightAt( p );
		let Lu = dot( wakeDepthWeights( d ), Y );
		let w1 = sc.y - Lu * ( dt * ${$(d)} );
		let h1 = sc.x + w1 * dt;
		let cl = f32( ( i32( col ) - i32( wk.origin.x ) ) & i32( WAKE_MASK ) ) + 0.5;
		let edge = min( min( cl, f32( WAKE_N ) - cl ), ez );
		let sig = smoothstep( ${$(En)}, 0.0, edge );
		let k = exp( dt * ( sig * sig * - 6.0 ) );
		wakeState[ idx ] = vec4f( h1 * k, w1 * k, sc.z, sc.w );
		wakeAerA[ idx ] = wakeAerB[ idx ];
	}
}
`})}_buildReaders(){this.module=new j({name:`wake`,deps:[this.commonModule],uniforms:this.readerParams,uniformName:`wakeParams`,bindings:{wakeDisplay:{texture:this.display},wakeNear:{texture:this.nearTex},wakeAerTex:{texture:this.aerTex}},code:`
fn wakeEdgeDist( xz: vec2f ) -> f32 {
	let rel = abs( xz - wakeParams.center );
	return WAKE_SIZE / 2.0 - max( rel.x, rel.y );
}
fn wakeFade( xz: vec2f ) -> f32 { return smoothstep( 4.0, 16.0, wakeEdgeDist( xz ) ) * wakeParams.amount; }
// foam and aeration: a long fade toward the window edge, no visible end of the track
fn wakeFadeLong( xz: vec2f ) -> f32 { return smoothstep( 4.0, 45.0, wakeEdgeDist( xz ) ) * wakeParams.amount; }

// template texel coordinates of world xz (boat frame)
fn wakeNearCoord( xz: vec2f ) -> vec2f {
	let rel = xz - wakeParams.boatPos;
	let cs = wakeParams.boatRot.x; let sn = wakeParams.boatRot.y;
	let bx = rel.x * cs - rel.y * sn; let bz = rel.x * sn + rel.y * cs;
	return vec2f( ( bx - ${$(kn)} ) * ${$(Dn/3.2)}, ( bz - ${$(An)} ) * ${$(On/8.8)} ) - 0.5;
}
fn wakeInTemplate( tc: vec2f ) -> bool { return tc.x > 0.0 && tc.y > 0.0 && tc.x < ${$(31)} && tc.y < ${$(87)}; }

// (outside the simulated window, or asleep, both fades are 0: nothing to read)
fn wakeOff( xz: vec2f ) -> bool { return wakeParams.amount <= 0.0 || wakeEdgeDist( xz ) <= 4.0; }

fn wakeSample( xz: vec2f ) -> vec4f {
	if ( wakeOff( xz ) ) { return vec4f( 0.0 ); }
	var s = textureSampleLevel( wakeDisplay, smpLinearRepeat, xz / WAKE_SIZE, 0.0 ) * vec4f( vec3f( wakeFade( xz ) ), wakeFadeLong( xz ) );
	// the forced depression under the hull is covered by it: keep its edge out of the normals
	let tc = wakeNearCoord( xz );
	if ( wakeInTemplate( tc ) ) {
		let m = textureLoad( wakeNear, vec2i( tc + 0.5 ), 0 ).y;
		s = vec4f( s.x, s.yz * ( 1.0 - m ), s.w );
	}
	return s;
}

// aeration (0..aerOut): the aeration texture is read with textureLoad (bilinear by hand), then
// mottled: a noise fixed in the water sets how milky each patchN is and where the band's edge
// falls (soft, irregular), so it breaks into clouds and streaks instead of a uniform ribbon
fn wakeAeration( xz: vec2f ) -> f32 {
	var out = 0.0;
	if ( wakeOff( xz ) ) { return out; }
	let tc = xz / WAKE_CELL - 0.5;
	let i = vec2i( floor( tc ) );
	let fr = fract( tc );
	let M = vec2i( i32( WAKE_MASK ) );
	let a = mix( mix( textureLoad( wakeAerTex, i & M, 0 ).x, textureLoad( wakeAerTex, ( i + vec2i( 1, 0 ) ) & M, 0 ).x, fr.x ),
		mix( textureLoad( wakeAerTex, ( i + vec2i( 0, 1 ) ) & M, 0 ).x, textureLoad( wakeAerTex, ( i + vec2i( 1, 1 ) ) & M, 0 ).x, fr.x ), fr.y );
	if ( a > 0.01 ) {
		let m = wakeNoise( xz * 0.3 + vec2f( frame.time * 0.02, 0.0 ) ) * 0.55 + wakeNoise( xz * 0.85 + 17.3 ) * 0.45;
		let aN = ( 1.0 - exp( a * - 0.5 ) ) * ( m * 0.8 + 0.6 );
		out = smoothstep( m * 0.2 + 0.03, m * 0.2 + 0.55, aN ) * wakeParams.aerOut * wakeFadeLong( xz );
	}
	return out;
}

fn wakeHeight( xz: vec2f ) -> f32 {
	if ( wakeOff( xz ) ) { return 0.0; }
	var h = textureSampleLevel( wakeDisplay, smpLinearRepeat, xz / WAKE_SIZE, 0.0 ).x;
	let tc = wakeNearCoord( xz );
	if ( wakeInTemplate( tc ) ) {
		// under the hull only waves moving relative to it remain (an old wake being crossed);
		// small residuals are sampling jitter of the steep near field and are dropped
		// (bilinear by hand: the template has no sampler)
		let i = vec2i( floor( tc ) );
		let fr = fract( tc );
		let a = textureLoad( wakeNear, i, 0 ); let b = textureLoad( wakeNear, i + vec2i( 1, 0 ), 0 );
		let c = textureLoad( wakeNear, i + vec2i( 0, 1 ), 0 ); let d = textureLoad( wakeNear, i + vec2i( 1, 1 ), 0 );
		let t = mix( mix( a, b, fr.x ), mix( c, d, fr.x ), fr.y );
		let r = h - t.x;
		h = mix( h, r * smoothstep( wakeParams.dead.x, wakeParams.dead.y, abs( r ) ), t.y );
	}
	return h * wakeFade( xz ) * wakeParams.amplitude;
}

// Displacement (vec3) of the wake surface at world xz (Lagrangian point of the ocean grid).
fn wakeDisplacement( xz: vec2f ) -> vec3f { return vec3f( 0.0, wakeHeight( xz ), 0.0 ); }

// slopes: (dh/dx, dh/dz), foam, aeration (0..1, bubbles in the water column: the prop race and
// breaking; lingers ~25 s, widening)
struct WakeFrag { slopes: vec2f, foam: f32, aeration: f32 };
fn wakeFragment( xz: vec2f ) -> WakeFrag {
	let s = wakeSample( xz );
	var o: WakeFrag;
	o.slopes = s.yz * wakeParams.amplitude;
	o.foam = s.w;
	o.aeration = wakeAeration( xz );
	return o;
}
`})}_dispatch(){y.computePass(`Wake`,e=>{this.rowKernel.dispatch(Q,{pass:e}),this.colKernel.dispatch(Q,{pass:e}),this.invKernel.dispatch(Q,{pass:e})})}update(e){let t=this.boat,n=Math.hypot(t.velocity.x,t.velocity.z),r=n>.5||t.driven&&Math.abs(t.throttle)>.04;if(this.idleTime=r?0:this.idleTime+e,this.idleTime>this.settleTime){this.sleeping=!0,this.uAmount.value=0,this.primed||this._prime();return}this.sleeping&&(this.sleeping=!1,this.hasWindow=!1,this.uReset.value=1),this.uAmount.value=Math.min(1,(this.settleTime-this.idleTime)/4);let i=Math.min(Math.max(e,1/240),1/30);this.uDt.value=i;let a=t.position.x/Cn,o=t.position.z/Cn,s=this.center;(!this.hasWindow||Math.abs(a-s.x)>Q||Math.abs(o-s.y)>Q)&&(s.set(Math.round(a),Math.round(o)),this.hasWindow=!0,this.uReset.value=1),a-s.x>170&&(s.x=Math.ceil(a-170)),s.x-a>170&&(s.x=Math.floor(a+170)),o-s.y>170&&(s.y=Math.ceil(o-170)),s.y-o>170&&(s.y=Math.floor(o+170)),this.uPrev.value.copy(this.uOrigin.value),this.uOrigin.value.set(s.x-xn,s.y-xn),this.uReset.value>.5&&this.uPrev.value.copy(this.uOrigin.value),this.uCenter.value.set(s.x*Cn,s.y*Cn);let c=t.forward(Mn),l=Math.atan2(c.x,c.z);this.uBoatPos.value.set(t.position.x,t.position.z),this.uBoatRot.value.set(Math.cos(l),Math.sin(l)),this._scheduleTrim(n),this.uSpeed.value=n,this.uDyn.value=this.dynamicPressure*n*n/(2*d);let u=g.smoothstep(n,2,9);this.uHollow.value=.35+.015*n*n,this.uHollowK.value=.3*u,this.uSource.value=this.sourceGain*(1+.2*u);let f=t.driven?Math.abs(t.throttle)*t.rpm:0;this.uWash.value=f*1+g.smoothstep(n,1.5,7)*.5,this.uWashW.value=.7+.6*g.smoothstep(n,2,9),this.uBow.value=g.smoothstep(n,3.5,9),this.uNearRate.value=this.uReset.value>.5?1:1-Math.exp(-i/.25),this._dispatch(),this.primed=!0,this.uReset.value=0,this.stepCount++}_prime(){this.primed=!0,this.uReset.value=1,this.uPrev.value.copy(this.uOrigin.value),this._dispatch()}_scheduleTrim(e){let t=g.smoothstep(e,3,10);this.uTrim.value.set(-.08*t,0,-.035*t)}},Mn=new x;export{qe as C,de as E,ot as S,_e as T,_t as _,fn as a,gt as b,sn as c,Ht as d,Bt as f,ht as g,wt as h,pn as i,tn as l,jt as m,vn as n,un as o,Mt as p,gn as r,cn as s,jn as t,qt as u,vt as v,ge as w,ft as x,mt as y};