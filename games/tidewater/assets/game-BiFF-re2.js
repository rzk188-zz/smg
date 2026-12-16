var e=Object.defineProperty,t=(t,n)=>{let r={};for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n||e(r,Symbol.toStringTag,{value:`Module`}),r},n=Math.PI/180,r=180/Math.PI,i=[];for(let e=0;e<256;e++)i[e]=(e<16?`0`:``)+e.toString(16);function a(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(i[e&255]+i[e>>8&255]+i[e>>16&255]+i[e>>24&255]+`-`+i[t&255]+i[t>>8&255]+`-`+i[t>>16&15|64]+i[t>>24&255]+`-`+i[n&63|128]+i[n>>8&255]+`-`+i[n>>16&255]+i[n>>24&255]+i[r&255]+i[r>>8&255]+i[r>>16&255]+i[r>>24&255]).toLowerCase()}var o=(e,t,n)=>Math.max(t,Math.min(n,e)),s=(e,t)=>(e%t+t)%t,c=(e,t,n,r,i)=>r+(e-t)*(i-r)/(n-t),l=(e,t,n)=>e===t?0:(n-e)/(t-e),u=(e,t,n)=>(1-n)*e+n*t,d=(e,t,n,r)=>u(e,t,1-Math.exp(-n*r)),f=(e,t=1)=>t-Math.abs(s(e,t*2)-t);function p(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function m(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}var h=(e,t)=>e+Math.floor(Math.random()*(t-e+1)),g=(e,t)=>e+Math.random()*(t-e),_=e=>e*(.5-Math.random()),v=1234567;function y(e){e!==void 0&&(v=e);let t=v+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}var b=e=>e*n,x=e=>e*r,S=e=>!(e&e-1)&&e!==0,C=e=>2**Math.ceil(Math.log(e)/Math.LN2),ee=e=>2**Math.floor(Math.log(e)/Math.LN2);function te(e,t){switch(t.constructor){case Float32Array:case Float64Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:case Uint8ClampedArray:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:return e}}function w(e,t){switch(t.constructor){case Float32Array:case Float64Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:case Uint8ClampedArray:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:return e}}var T={normalize:w,denormalize:te,DEG2RAD:n,RAD2DEG:r,generateUUID:a,clamp:o,euclideanModulo:s,mapLinear:c,inverseLerp:l,lerp:u,damp:d,pingpong:f,smoothstep:p,smootherstep:m,randInt:h,randFloat:g,randFloatSpread:_,seededRandom:y,degToRad:b,radToDeg:x,isPowerOfTwo:S,ceilPowerOfTwo:C,floorPowerOfTwo:ee},E=class e{constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){return e===0?this.x=t:this.y=t,this}getComponent(e){return e===0?this.x:this.y}clone(){return new e(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());return t===0?Math.PI/2:Math.acos(Math.max(-1,Math.min(1,this.dot(e)/t)))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};E.prototype.isVector2=!0;var D=class e{constructor(e=0,t=0,n=0,r=1){this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback=O}static slerpFlat(t,n,r,i,a,o,s){let c=new e().fromArray(r,i),l=new e().fromArray(a,o);c.slerp(l,s).toArray(t,n)}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new e(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}identity(){return this.set(0,0,0,1)}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos(n/2),s=Math.cos(r/2),c=Math.cos(i/2),l=Math.sin(n/2),u=Math.sin(r/2),d=Math.sin(i/2);switch(a){case`XYZ`:this._x=l*s*c+o*u*d,this._y=o*u*c-l*s*d,this._z=o*s*d+l*u*c,this._w=o*s*c-l*u*d;break;case`YXZ`:this._x=l*s*c+o*u*d,this._y=o*u*c-l*s*d,this._z=o*s*d-l*u*c,this._w=o*s*c+l*u*d;break;case`ZXY`:this._x=l*s*c-o*u*d,this._y=o*u*c+l*s*d,this._z=o*s*d+l*u*c,this._w=o*s*c-l*u*d;break;case`ZYX`:this._x=l*s*c-o*u*d,this._y=o*u*c+l*s*d,this._z=o*s*d-l*u*c,this._w=o*s*c+l*u*d;break;case`YZX`:this._x=l*s*c+o*u*d,this._y=o*u*c+l*s*d,this._z=o*s*d-l*u*c,this._w=o*s*c-l*u*d;break;case`XZY`:this._x=l*s*c-o*u*d,this._y=o*u*c-l*s*d,this._z=o*s*d+l*u*c,this._w=o*s*c+l*u*d;break;default:throw Error(`Quaternion.setFromEuler: unknown order `+a)}return t&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.x*t.x+e.y*t.y+e.z*t.z+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Math.max(-1,Math.min(1,this.dot(e)))))}rotateTowards(e,t){let n=this.angleTo(e);return n===0?this:this.slerp(e,Math.min(1,t/n))}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this.lengthSq())}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z,s=e._x,c=e._y,l=e._z,u=e._w;if(o<0&&(s=-s,c=-c,l=-l,u=-u,o=-o),o>=1)return this;let d=1-o*o;if(d<=2**-52){let e=1-t;return this._w=e*a+t*u,this._x=e*n+t*s,this._y=e*r+t*c,this._z=e*i+t*l,this.normalize()}let f=Math.sqrt(d),p=Math.atan2(f,o),m=Math.sin((1-t)*p)/f,h=Math.sin(t*p)/f;return this._w=a*m+u*h,this._x=n*m+s*h,this._y=r*m+c*h,this._z=i*m+l*h,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this.set(e.getX(t),e.getY(t),e.getZ(t),e.getW(t))}_onChange(e){return this._onChangeCallback=e,this}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}};function O(){}D.prototype.isQuaternion=!0;var ne=new D,k=class e{constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){return e===0?this.x=t:e===1?this.y=t:this.z=t,this}getComponent(e){return e===0?this.x:e===1?this.y:this.z}clone(){return new e(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}applyEuler(e){return this.applyQuaternion(ne.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(ne.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){let t=this.dot(e)/(e.lengthSq()||1);return this.addScaledVector(e,-t)}reflect(e){return this.addScaledVector(e,-2*this.dot(e))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());return t===0?Math.PI/2:Math.acos(Math.max(-1,Math.min(1,this.dot(e)/t)))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.set(t,n,r)}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};k.prototype.isVector3=!0;var A=class e{constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){return this[`xyzw`[e]]=t,this}getComponent(e){return this[`xyzw`[e]]}clone(){return new e(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.dot(this)}length(){return Math.sqrt(this.dot(this))}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};A.prototype.isVector4=!0;var re=2001,ie=new k,ae=new k,oe=new k,se=new k,ce=new D,le=new k(1,1,1),ue=new k,j=class e{constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1)}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)t[e]=n[e];return this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1)}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1)}extractRotation(e){let t=this.elements,n=e.elements,r=1/ie.setFromMatrixColumn(e,0).length(),i=1/ie.setFromMatrixColumn(e,1).length(),a=1/ie.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){return this.compose(ue,ce.setFromEuler(e,!1),le)}makeRotationFromQuaternion(e){return this.compose(ue,e,le)}lookAt(e,t,n){let r=this.elements;return se.subVectors(e,t),se.lengthSq()===0&&(se.z=1),se.normalize(),ae.crossVectors(n,se),ae.lengthSq()===0&&(Math.abs(n.z)===1?se.x+=1e-4:se.z+=1e-4,se.normalize(),ae.crossVectors(n,se)),ae.normalize(),oe.crossVectors(se,ae),r[0]=ae.x,r[4]=oe.x,r[8]=se.x,r[1]=ae.y,r[5]=oe.y,r[9]=se.y,r[2]=ae.z,r[6]=oe.z,r[10]=se.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],ee=r[12],te=r[1],w=r[5],T=r[9],E=r[13],D=r[2],O=r[6],ne=r[10],k=r[14],A=r[3],re=r[7],ie=r[11],ae=r[15];return i[0]=a*x+o*te+s*D+c*A,i[4]=a*S+o*w+s*O+c*re,i[8]=a*C+o*T+s*ne+c*ie,i[12]=a*ee+o*E+s*k+c*ae,i[1]=l*x+u*te+d*D+f*A,i[5]=l*S+u*w+d*O+f*re,i[9]=l*C+u*T+d*ne+f*ie,i[13]=l*ee+u*E+d*k+f*ae,i[2]=p*x+m*te+h*D+g*A,i[6]=p*S+m*w+h*O+g*re,i[10]=p*C+m*T+h*ne+g*ie,i[14]=p*ee+m*E+h*k+g*ae,i[3]=_*x+v*te+y*D+b*A,i[7]=_*S+v*w+y*O+b*re,i[11]=_*C+v*T+y*ne+b*ie,i[15]=_*ee+v*E+y*k+b*ae,this}multiplyScalar(e){let t=this.elements;for(let n=0;n<16;n++)t[n]*=e;return this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=d*g-f*h,v=u*g-f*m,y=u*h-d*m,b=l*g-f*p,x=l*h-d*p,S=l*m-u*p;return t*(o*_-s*v+c*y)-n*(a*_-s*b+c*x)+r*(a*v-o*b+c*S)-i*(a*y-o*x+s*S)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,ee=l*h-d*p,te=l*g-f*p,w=u*h-d*m,T=u*g-f*m,E=d*g-f*h,D=_*E-v*T+y*w+b*te-x*ee+S*C;if(D===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let O=1/D;return e[0]=(o*E-s*T+c*w)*O,e[1]=(r*T-n*E-i*w)*O,e[2]=(m*S-h*x+g*b)*O,e[3]=(d*x-u*S-f*b)*O,e[4]=(s*te-a*E-c*ee)*O,e[5]=(t*E-r*te+i*ee)*O,e[6]=(h*y-p*S-g*v)*O,e[7]=(l*S-d*y+f*v)*O,e[8]=(a*T-o*te+c*C)*O,e[9]=(n*te-t*T-i*C)*O,e[10]=(p*x-m*y+g*_)*O,e[11]=(u*y-l*x-f*_)*O,e[12]=(o*ee-a*w-s*C)*O,e[13]=(t*w-n*ee+r*C)*O,e[14]=(m*v-p*b-h*_)*O,e[15]=(l*b-u*v+d*_)*O,this}scale(e){let t=this.elements;return t[0]*=e.x,t[4]*=e.y,t[8]*=e.z,t[1]*=e.x,t[5]*=e.y,t[9]*=e.z,t[2]*=e.x,t[6]*=e.y,t[10]*=e.z,t[3]*=e.x,t[7]*=e.y,t[11]*=e.z,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1)}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1)}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1)}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1)}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1)}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1)}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1)}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=Math.hypot(r[0],r[1],r[2]),a=Math.hypot(r[4],r[5],r[6]),o=Math.hypot(r[8],r[9],r[10]);this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14];let s=de.copy(this),c=s.elements,l=1/i,u=1/a,d=1/o;return c[0]*=l,c[1]*=l,c[2]*=l,c[4]*=u,c[5]*=u,c[6]*=u,c[8]*=d,c[9]*=d,c[10]*=d,t.setFromRotationMatrix(s),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=re,s=!0){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m,h=a===1/0;if(s){if(o!==2001)throw Error(`Matrix4.makePerspective: reversed depth requires WebGPU clip space`);p=h?0:i/(a-i),m=h?i:a*i/(a-i)}else o===2001?(p=h?-1:-a/(a-i),m=h?-i:-a*i/(a-i)):(p=h?-1:-(a+i)/(a-i),m=h?-2*i:-2*a*i/(a-i));return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=re,s=!0){let c=this.elements,l=1/(t-e),u=1/(n-r),d=1/(a-i),f=(t+e)*l,p=(n+r)*u,m,h;return s?(m=a*d,h=d):o===2001?(m=-i*d,h=-d):(m=-(a+i)*d,h=-2*d),c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-p,c[2]=0,c[6]=0,c[10]=h,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){for(let t=0;t<16;t++)if(this.elements[t]!==e.elements[t])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;for(let r=0;r<16;r++)e[t+r]=n[r];return e}};j.prototype.isMatrix4=!0;var de=new j,fe=new j,pe=new D,me=e=>Math.max(-1,Math.min(1,e)),he=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this._x=t,this._y=n,this._z=r,this._order=i,this._onChangeCallback=ge}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new e(this._x,this._y,this._z,this._order)}copy(e){return this.set(e._x,e._y,e._z,e._order)}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10],p=.9999999;switch(t){case`XYZ`:this._y=Math.asin(me(o)),Math.abs(o)<p?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-me(l)),Math.abs(l)<p?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(me(d)),Math.abs(d)<p?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-me(u)),Math.abs(u)<p?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(me(s)),Math.abs(s)<p?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-me(a)),Math.abs(a)<p?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:throw Error(`Euler.setFromRotationMatrix: unknown order `+t)}return this._order=t,n&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return fe.makeRotationFromQuaternion(e),this.setFromRotationMatrix(fe,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return pe.setFromEuler(this),this.setFromQuaternion(pe,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};function ge(){}he.DEFAULT_ORDER=`XYZ`,he.prototype.isEuler=!0;var _e=class e{constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1)}copy(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)t[e]=n[e];return this}clone(){return new e().fromArray(this.elements)}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10])}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;for(let n=0;n<9;n++)t[n]*=e;return this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}makeTranslation(e,t){return e.isVector2&&(t=e.y,e=e.x),this.set(1,0,e,0,1,t,0,0,1)}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1)}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1)}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1)}scale(e,t){return this.premultiply(ve.makeScale(e,t))}rotate(e){return this.premultiply(ve.makeRotation(-e))}translate(e,t){return this.premultiply(ve.makeTranslation(e,t))}equals(e){for(let t=0;t<9;t++)if(this.elements[t]!==e.elements[t])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){for(let n=0;n<9;n++)e[t+n]=this.elements[n];return e}};_e.prototype.isMatrix3=!0;var ve=new _e,ye=`srgb`,be=`srgb-linear`,xe=e=>e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4,Se=e=>e<.0031308?e*12.92:1.055*e**.41666-.055,Ce=e=>Math.max(0,Math.min(1,e)),we=(e,t)=>(e%t+t)%t;function Te(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Ee={h:0,s:0,l:0},De=class e{constructor(e,t,n){this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){if(e===void 0)return this;e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=ye){return e=Math.floor(e),this.setRGB((e>>16&255)/255,(e>>8&255)/255,(e&255)/255,t)}setRGB(e,t,n,r=be){return r===`srgb`&&(e=xe(e),t=xe(t),n=xe(n)),this.r=e,this.g=t,this.b=n,this}setHSL(e,t,n,r=be){if(e=we(e,1),t=Ce(t),n=Ce(n),t===0)return this.setRGB(n,n,n,r);let i=n<=.5?n*(1+t):n+t-n*t,a=2*n-i;return this.setRGB(Te(a,i,e+1/3),Te(a,i,e),Te(a,i,e-1/3),r)}setStyle(e,t=ye){let n;if(n=/^#([A-Fa-f\d]+)$/.exec(e)){let e=n[1];if(e.length===3)return this.setRGB(parseInt(e[0],16)/15,parseInt(e[1],16)/15,parseInt(e[2],16)/15,t);if(e.length===6)return this.setHex(parseInt(e,16),t)}else if(n=/^rgba?\(\s*([\d.]+)(%?)\s*,\s*([\d.]+)%?\s*,\s*([\d.]+)%?\s*(?:,\s*[\d.]+\s*)?\)$/.exec(e)){let e=n[2]===`%`?100:255;return this.setRGB(Math.min(1,n[1]/e),Math.min(1,n[3]/e),Math.min(1,n[4]/e),t)}else if(n=/^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*(?:,\s*[\d.]+\s*)?\)$/.exec(e))return this.setHSL(n[1]/360,n[2]/100,n[3]/100,t);else if(Oe[e.toLowerCase()]!==void 0)return this.setHex(Oe[e.toLowerCase()],t);return console.warn(`Color: unknown color `+e),this}clone(){return new e(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=xe(e.r),this.g=xe(e.g),this.b=xe(e.b),this}copyLinearToSRGB(e){return this.r=Se(e.r),this.g=Se(e.g),this.b=Se(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this)}convertLinearToSRGB(){return this.copyLinearToSRGB(this)}getHex(e=ye){let t=this.r,n=this.g,r=this.b;return e===`srgb`&&(t=Se(t),n=Se(n),r=Se(r)),Math.round(Ce(t)*255)*65536+Math.round(Ce(n)*255)*256+Math.round(Ce(r)*255)}getHexString(e=ye){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=be){let n=this.r,r=this.g,i=this.b;t===`srgb`&&(n=Se(n),r=Se(r),i=Se(i));let a=Math.max(n,r,i),o=Math.min(n,r,i),s=0,c=0,l=(o+a)/2;if(o!==a){let e=a-o;c=l<=.5?e/(a+o):e/(2-a-o),s=a===n?(r-i)/e+(r<i?6:0):a===r?(i-n)/e+2:(n-r)/e+4,s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=be){return e.r=this.r,e.g=this.g,e.b=this.b,t===`srgb`&&(e.r=Se(e.r),e.g=Se(e.g),e.b=Se(e.b)),e}getStyle(e=ye){let t=this.getRGB({},e);return`rgb(${Math.round(t.r*255)},${Math.round(t.g*255)},${Math.round(t.b*255)})`}offsetHSL(e,t,n){return this.getHSL(Ee),this.setHSL(Ee.h+e,Ee.s+t,Ee.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}};De.prototype.isColor=!0;var Oe={black:0,white:16777215,red:16711680,green:32768,lime:65280,blue:255,yellow:16776960,cyan:65535,magenta:16711935,gray:8421504,grey:8421504,orange:16753920};De.NAMES=Oe;var ke=new k,Ae=Array.from({length:8},()=>new k),je=class e{constructor(e=new k(1/0,1/0,1/0),t=new k(-1/0,-1/0,-1/0)){this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0;t<e.length;t+=3)this.expandByPoint(ke.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0;t<e.count;t++)this.expandByPoint(ke.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t of e)this.expandByPoint(t);return this}setFromCenterAndSize(e,t){return ke.copy(t).multiplyScalar(.5),this.min.copy(e).sub(ke),this.max.copy(e).add(ke),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new e().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t&&r!==void 0)for(let t=0;t<r.count;t++)this.expandByPoint(ke.fromBufferAttribute(r,t).applyMatrix4(e.matrixWorld));else n.boundingBox===null&&n.computeBoundingBox(),Me.copy(n.boundingBox).applyMatrix4(e.matrixWorld),this.union(Me)}for(let n of e.children)this.expandByObject(n,t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ke),ke.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n,r=e.normal;return r.x>0?(t=r.x*this.min.x,n=r.x*this.max.x):(t=r.x*this.max.x,n=r.x*this.min.x),r.y>0?(t+=r.y*this.min.y,n+=r.y*this.max.y):(t+=r.y*this.max.y,n+=r.y*this.min.y),r.z>0?(t+=r.z*this.min.z,n+=r.z*this.max.z):(t+=r.z*this.max.z,n+=r.z*this.min.z),t<=-e.constant&&n>=-e.constant}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ke).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?(e.makeEmpty(),e):(this.getCenter(e.center),e.radius=this.getSize(ke).length()*.5,e)}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){if(this.isEmpty())return this;let t=this.min,n=this.max;return Ae[0].set(t.x,t.y,t.z).applyMatrix4(e),Ae[1].set(t.x,t.y,n.z).applyMatrix4(e),Ae[2].set(t.x,n.y,t.z).applyMatrix4(e),Ae[3].set(t.x,n.y,n.z).applyMatrix4(e),Ae[4].set(n.x,t.y,t.z).applyMatrix4(e),Ae[5].set(n.x,t.y,n.z).applyMatrix4(e),Ae[6].set(n.x,n.y,t.z).applyMatrix4(e),Ae[7].set(n.x,n.y,n.z).applyMatrix4(e),this.setFromPoints(Ae)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}};je.prototype.isBox3=!0;var Me=new je,Ne=new je,Pe=new k,Fe=class e{constructor(e=new k,t=-1){this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){t===void 0?Ne.setFromPoints(e).getCenter(this.center):this.center.copy(t);let n=0;for(let t of e)n=Math.max(n,this.center.distanceToSquared(t));return this.radius=Math.sqrt(n),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}clone(){return new e().copy(this)}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&t.sub(this.center).normalize().multiplyScalar(this.radius).add(this.center),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius))}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Pe.subVectors(e,this.center);let t=Pe.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Pe,n/e),this.radius+=n}return this}union(e){if(e.isEmpty())return this;if(this.isEmpty())return this.copy(e);let t=this.center.distanceTo(e.center);if(t+e.radius<=this.radius)return this;if(t+this.radius<=e.radius)return this.copy(e);let n=(t+this.radius+e.radius)*.5;return this.center.lerp(e.center,(n-this.radius)/t),this.radius=n,this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}};Fe.prototype.isSphere=!0;var Ie=new k,Le=new k,Re=new _e,ze=class e{constructor(e=new k(1,0,0),t=0){this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(e),this}setFromCoplanarPoints(e,t,n){let r=Ie.subVectors(n,t).cross(Le.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e)}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}clone(){return new e().copy(this)}normalize(){let e=this.normal.length();if(e===0)return this;let t=1/e;return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}applyMatrix4(e,t){let n=t||Re.getNormalMatrix(e),r=this.coplanarPoint(Ie).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}};ze.prototype.isPlane=!0;var Be=new Fe,Ve=new k,He=class e{constructor(e=new ze,t=new ze,n=new ze,r=new ze,i=new ze,a=new ze){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){for(let t=0;t<6;t++)this.planes[t].copy(e.planes[t]);return this}clone(){return new e().copy(this)}setFromProjectionMatrix(e,t=re,n=!0){let r=this.planes,i=e.elements,a=i[0],o=i[4],s=i[8],c=i[12],l=i[1],u=i[5],d=i[9],f=i[13],p=i[2],m=i[6],h=i[10],g=i[14],_=i[3],v=i[7],y=i[11],b=i[15];return r[0].setComponents(_+a,v+o,y+s,b+c).normalize(),r[1].setComponents(_-a,v-o,y-s,b-c).normalize(),r[2].setComponents(_+l,v+u,y+d,b+f).normalize(),r[3].setComponents(_-l,v-u,y-d,b-f).normalize(),n?(r[4].setComponents(_-p,v-m,y-h,b-g).normalize(),r[5].setComponents(p,m,h,g).normalize()):t===2e3?(r[4].setComponents(_+p,v+m,y+h,b+g).normalize(),r[5].setComponents(_-p,v-m,y-h,b-g).normalize()):(r[4].setComponents(p,m,h,g).normalize(),r[5].setComponents(_-p,v-m,y-h,b-g).normalize()),this}intersectsObject(e){let t=e.geometry;return t.boundingSphere===null&&t.computeBoundingSphere(),Be.copy(t.boundingSphere).applyMatrix4(e.matrixWorld),this.intersectsSphere(Be)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n].normal;if(Ve.x=r.x>0?e.max.x:e.min.x,Ve.y=r.y>0?e.max.y:e.min.y,Ve.z=r.z>0?e.max.z:e.min.z,t[n].distanceToPoint(Ve)<0)return!1}return!0}containsPoint(e){for(let t=0;t<6;t++)if(this.planes[t].distanceToPoint(e)<0)return!1;return!0}},Ue=class{constructor(){this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}getPoint(){throw Error(`Curve.getPoint() not implemented`)}getPointAt(e,t){return this.getPoint(this.getUtoTmapping(e),t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[0],n=this.getPoint(0),r=0;for(let i=1;i<=e;i++){let a=this.getPoint(i/e);r+=a.distanceTo(n),t.push(r),n=a}return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=n.length,i=t===null?e*n[r-1]:t,a=0,o=r-1;for(;a<=o;){let e=Math.floor(a+(o-a)/2),t=n[e]-i;if(t<0)a=e+1;else if(t>0)o=e-1;else{o=e;break}}let s=o;if(n[s]===i)return s/(r-1);let c=n[s],l=n[s+1];return(s+(i-c)/(l-c))/(r-1)}getTangent(e,t=new k){let n=1e-4,r=Math.max(0,e-n),i=Math.min(1,e+n),a=this.getPoint(r),o=this.getPoint(i);return t.copy(o).sub(a).normalize()}getTangentAt(e,t){return this.getTangent(this.getUtoTmapping(e),t)}computeFrenetFrames(e,t){let n=new k,r=[],i=[],a=[],o=new k,s=new j;for(let t=0;t<=e;t++)r[t]=this.getTangentAt(t/e,new k);i[0]=new k,a[0]=new k;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(Math.max(-1,Math.min(1,r[t-1].dot(r[t]))));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(Math.max(-1,Math.min(1,i[0].dot(i[e]))))/e;r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}};function We(e,t,n,r,i){e[0]=t,e[1]=r,e[2]=-3*t+3*n-2*r-i,e[3]=2*t-2*n+r+i}function Ge(e,t,n,r,i,a){We(e,n,r,a*(r-t),a*(i-n))}function Ke(e,t,n,r,i,a,o,s){let c=(n-t)/a-(r-t)/(a+o)+(r-n)/o,l=(r-n)/o-(i-n)/(o+s)+(i-r)/s;c*=o,l*=o,We(e,n,r,c,l)}var qe=(e,t)=>e[0]+t*(e[1]+t*(e[2]+t*e[3])),Je=[0,0,0,0],Ye=[0,0,0,0],Xe=[0,0,0,0],Ze=new k,Qe=new k,$e=class e extends Ue{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new k){let n=this.points,r=n.length,i=(r-+!this.closed)*e,a=Math.floor(i),o=i-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:o===0&&a===r-1&&(a=r-2,o=1);let s,c;s=this.closed||a>0?n[(a-1)%r]:Ze.subVectors(n[0],n[1]).add(n[0]);let l=n[a%r],u=n[(a+1)%r];if(c=this.closed||a+2<r?n[(a+2)%r]:Qe.subVectors(n[r-1],n[r-2]).add(n[r-1]),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=s.distanceToSquared(l)**+e,n=l.distanceToSquared(u)**+e,r=u.distanceToSquared(c)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Ke(Je,s.x,l.x,u.x,c.x,t,n,r),Ke(Ye,s.y,l.y,u.y,c.y,t,n,r),Ke(Xe,s.z,l.z,u.z,c.z,t,n,r)}else Ge(Je,s.x,l.x,u.x,c.x,this.tension),Ge(Ye,s.y,l.y,u.y,c.y,this.tension),Ge(Xe,s.z,l.z,u.z,c.z,this.tension);return t.set(qe(Je,o),qe(Ye,o),qe(Xe,o))}copy(e){return super.copy(e),this.points=e.points.map(e=>e.clone()),this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}clone(){return new e().copy(this)}};$e.prototype.isCatmullRomCurve3=!0;function et(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}var tt=e=>et(e)<0;function nt(e){let t=e.length;t>2&&e[t-1].x===e[0].x&&e[t-1].y===e[0].y&&e.pop()}var rt=(e,t,n)=>(t.x-e.x)*(n.y-t.y)-(t.y-e.y)*(n.x-t.x),it=(e,t)=>e.x===t.x&&e.y===t.y;function at(e,t,n,r){return(n.x-r.x)*(e.y-r.y)>=(e.x-r.x)*(n.y-r.y)&&(e.x-r.x)*(t.y-r.y)>=(t.x-r.x)*(e.y-r.y)&&(t.x-r.x)*(n.y-r.y)>=(n.x-r.x)*(t.y-r.y)}function ot(e,t){let n=0;for(let r=0,i=e.length-1;r<e.length;i=r++)n+=t[e[i]].x*t[e[r]].y-t[e[r]].x*t[e[i]].y;return n}function st(e,t,n){let r=0;for(let e=1;e<t.length;e++)n[t[e]].x>n[t[r]].x&&(r=e);let i=n[t[r]],a=1/0,o=-1,s=e.length;for(let t=0;t<s;t++){let r=n[e[t]],c=n[e[(t+1)%s]];if(r.y<=i.y&&i.y<=c.y||c.y<=i.y&&i.y<=r.y){if(r.y===c.y)continue;let e=r.x+(i.y-r.y)*(c.x-r.x)/(c.y-r.y);e>=i.x&&e<a&&(a=e,o=r.x>c.x?t:(t+1)%s)}}if(o<0)return e;let c={x:a,y:i.y},l=n[e[o]];if(a!==l.x||i.y!==l.y){let t=1/0,r=l.y<i.y?[i,l,c]:[i,c,l],a=o;for(let c=0;c<s;c++){let u=(a+c)%s,d=n[e[u]];if(d.x<i.x||u===a)continue;let f=n[e[(u+s-1)%s]],p=n[e[(u+1)%s]];if(!(rt(f,d,p)<0)&&(d.x!==i.x||d.y!==i.y)||!ct(r,d))continue;let m=Math.abs(i.y-d.y)/(d.x-i.x||1e-12);(m<t||m===t&&d.x<l.x)&&(t=m,o=u,l=d)}}for(let t=0;t<s;t++){if(!it(n[e[t]],l))continue;let r=n[e[(t+s-1)%s]],a=n[e[(t+1)%s]],c=rt(r,l,i)>=0,u=rt(l,a,i)>=0;if(rt(r,l,a)>=0?c&&u:c||u){o=t;break}}let u=t.slice(r).concat(t.slice(0,r));return e.slice(0,o+1).concat(u,[t[r],e[o]],e.slice(o+1))}function ct(e,t){let[n,r,i]=rt(e[0],e[1],e[2])>=0?e:[e[0],e[2],e[1]];return at(n,r,i,t)}function lt(e,t,n){let r=e.slice(),i=0;for(;r.length>3&&i++<1e5;){let e=r.length,i=!1;for(let a=0;a<2&&!i;a++)for(let o=0;o<e;o++){let s=r[(o+e-1)%e],c=r[o],l=r[(o+1)%e],u=t[s],d=t[c],f=t[l],p=rt(u,d,f);if(a===0?p<=0:p<0)continue;let m=!0;if(p>0)for(let n=0;n<e;n++){let e=t[r[n]];if(!(it(e,u)||it(e,d)||it(e,f))&&at(u,d,f,e)){m=!1;break}}if(m){n.push([s,c,l]),r.splice(o,1),i=!0;break}}if(!i){let i=0,a=-1/0;for(let n=0;n<e;n++){let o=rt(t[r[(n+e-1)%e]],t[r[n]],t[r[(n+1)%e]]);o>a&&(a=o,i=n)}n.push([r[(i+e-1)%e],r[i],r[(i+1)%e]]),r.splice(i,1)}}return r.length===3&&n.push([r[0],r[1],r[2]]),n}function ut(e,t=[]){nt(e),t.forEach(nt);let n=e.concat(...t),r=e.map((e,t)=>t),i=ot(r,n)<0;i&&r.reverse();let a=e.length,o=t.map(e=>{let t=e.map((e,t)=>a+t);return a+=e.length,ot(t,n)>0&&t.reverse(),t}).filter(e=>e.length>=3);o.sort((e,t)=>Math.max(...t.map(e=>n[e].x))-Math.max(...e.map(e=>n[e].x)));for(let e of o)r=st(r,e,n);let s=lt(r,n,[]);if(i)for(let e of s){let t=e[0];e[0]=e[2],e[2]=t}return s}var dt={area:et,isClockWise:tt,triangulateShape:ut},ft=()=>typeof performance<`u`?performance.now():Date.now(),pt=class{constructor(){this._startTime=ft(),this._previousTime=0,this._currentTime=0,this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=()=>{e.hidden===!1&&this.reset()},e.addEventListener(`visibilitychange`,this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener(`visibilitychange`,this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=ft()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e===void 0?ft():e)-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}},mt=new Float32Array(1),ht=new Uint32Array(mt.buffer);function gt(e){Math.abs(e)>65504&&console.warn(`DataUtils.toHalfFloat(): value out of range.`),e=Math.max(-65504,Math.min(65504,e)),mt[0]=e;let t=ht[0],n=t>>>16&32768,r=t>>>23&255,i=t&8388607;if(r===255)return n|31744|i>>>13;let a=r-127+15;return a>=31?n|31744:a<=0?a<-10?n:n|(i|8388608)>>>14-a:n|a<<10|i>>>13}function _t(e){let t=e&32768?-1:1,n=e>>>10&31,r=e&1023;return n===0?t*2**-14*(r/1024):n===31?r?NaN:t*(1/0):t*2**(n-15)*(1+r/1024)}var vt={toHalfFloat:gt,fromHalfFloat:_t},yt=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].includes(t)||n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].includes(t)}removeEventListener(e,t){let n=this._listeners&&this._listeners[e];if(n===void 0)return;let r=n.indexOf(t);r!==-1&&n.splice(r,1)}dispatchEvent(e){let t=this._listeners&&this._listeners[e.type];if(t!==void 0){e.target=this;for(let n of t.slice())n.call(this,e);e.target=null}}},bt=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&(1<<e|0))}},xt=0,St=new k,Ct=new D,wt=new j,Tt=new k,Et=new k,Dt=new k,Ot=new D,kt=new k(1,0,0),At=new k(0,1,0),jt=new k(0,0,1),Mt={type:`added`},Nt={type:`removed`},Pt={type:`childadded`,child:null},Ft={type:`childremoved`,child:null},It=class e extends yt{constructor(){super(),Object.defineProperty(this,"id",{value:xt++}),this.uuid=a(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new k,n=new he,r=new D,i=new k(1,1,1);n._onChange(()=>r.setFromEuler(n,!1)),r._onChange(()=>n.setFromQuaternion(r,void 0,!1)),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new j},normalMatrix:{value:new _e}}),this.matrix=new j,this.matrixWorld=new j,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new bt,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.userData={}}onBeforeRender(){}onAfterRender(){}onBeforeShadow(){}onAfterShadow(){}dispose(){this.dispatchEvent({type:`dispose`})}applyMatrix4(e){return this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Ct.setFromAxisAngle(e,t),this.quaternion.multiply(Ct),this}rotateOnWorldAxis(e,t){return Ct.setFromAxisAngle(e,t),this.quaternion.premultiply(Ct),this}rotateX(e){return this.rotateOnAxis(kt,e)}rotateY(e){return this.rotateOnAxis(At,e)}rotateZ(e){return this.rotateOnAxis(jt,e)}translateOnAxis(e,t){return St.copy(e).applyQuaternion(this.quaternion),this.position.add(St.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(kt,e)}translateY(e){return this.translateOnAxis(At,e)}translateZ(e){return this.translateOnAxis(jt,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(wt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Tt.copy(e):Tt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Et.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?wt.lookAt(Et,Tt,this.up):wt.lookAt(Tt,Et,this.up),this.quaternion.setFromRotationMatrix(wt),r&&(wt.extractRotation(r.matrixWorld),Ct.setFromRotationMatrix(wt),this.quaternion.premultiply(Ct.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this||e&&e.isObject3D&&(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Mt),Pt.child=e,this.dispatchEvent(Pt),Pt.child=null),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Nt),Ft.child=e,this.dispatchEvent(Ft),Ft.child=null),this}removeFromParent(){return this.parent!==null&&this.parent.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),wt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),wt.multiply(e.parent.matrixWorld)),e.applyMatrix4(wt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Mt),this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n of this.children){let r=n.getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);for(let r of this.children)r.getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Et,e,Dt),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Et,Ot,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++){let r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(n===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(n.matrixWorld,this.matrix)),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++)e[t].matrixWorldAutoUpdate===!0&&e[t].updateWorldMatrix(!1,!0)}}clone(e){return new this.constructor().copy(this,e)}copy(t,n=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,t.onBeforeRender!==e.prototype.onBeforeRender&&(this.onBeforeRender=t.onBeforeRender),this.userData=JSON.parse(JSON.stringify(t.userData)),n===!0)for(let e of t.children)this.add(e.clone());return this}};It.DEFAULT_UP=new k(0,1,0),It.DEFAULT_MATRIX_AUTO_UPDATE=!0,It.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0,It.prototype.isObject3D=!0;var Lt=class extends It{constructor(){super(),this.type=`Group`}};Lt.prototype.isGroup=!0;var Rt=class extends It{constructor(){super(),this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new he,this.environmentIntensity=1,this.environmentRotation=new he,this.overrideMaterial=null}copy(e,t){return super.copy(e,t),this.background=e.background,this.environment=e.environment,this.fog=e.fog,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentRotation.copy(e.environmentRotation),this.environmentIntensity=e.environmentIntensity,this.overrideMaterial=e.overrideMaterial,this.matrixAutoUpdate=e.matrixAutoUpdate,this}};Rt.prototype.isScene=!0;var zt=35044,Bt=35048,Vt=new k,Ht=new E,Ut={getComponent(e,t){let n=this.array[this._idx(e,t)];return this.normalized?te(n,this.array):n},setComponent(e,t,n){return this.array[this._idx(e,t)]=this.normalized?w(n,this.array):n,this},getX(e){return this.getComponent(e,0)},getY(e){return this.getComponent(e,1)},getZ(e){return this.getComponent(e,2)},getW(e){return this.getComponent(e,3)},setX(e,t){return this.setComponent(e,0,t)},setY(e,t){return this.setComponent(e,1,t)},setZ(e,t){return this.setComponent(e,2,t)},setW(e,t){return this.setComponent(e,3,t)},setXY(e,t,n){return this.setComponent(e,0,t),this.setComponent(e,1,n)},setXYZ(e,t,n,r){return this.setComponent(e,0,t),this.setComponent(e,1,n),this.setComponent(e,2,r)},setXYZW(e,t,n,r,i){return this.setComponent(e,0,t),this.setComponent(e,1,n),this.setComponent(e,2,r),this.setComponent(e,3,i)},applyMatrix3(e){if(this.itemSize===2)for(let t=0;t<this.count;t++)Ht.fromBufferAttribute(this,t).applyMatrix3(e),this.setXY(t,Ht.x,Ht.y);else if(this.itemSize===3)for(let t=0;t<this.count;t++)Vt.fromBufferAttribute(this,t).applyMatrix3(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this},applyMatrix4(e){for(let t=0;t<this.count;t++)Vt.fromBufferAttribute(this,t).applyMatrix4(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this},applyNormalMatrix(e){for(let t=0;t<this.count;t++)Vt.fromBufferAttribute(this,t).applyNormalMatrix(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this},transformDirection(e){for(let t=0;t<this.count;t++)Vt.fromBufferAttribute(this,t).transformDirection(e),this.setXYZ(t,Vt.x,Vt.y,Vt.z);return this}},Wt=class extends yt{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`BufferAttribute: array should be a Typed Array.`);this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=zt,this.updateRanges=[],this.gpuType=1015,this.version=0,this.onUploadCallback=Gt}set needsUpdate(e){e===!0&&this.version++}_idx(e,t){return e*this.itemSize+t}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}onUpload(e){return this.onUploadCallback=e,this}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){let r=this.itemSize;e*=r,n*=t.itemSize;for(let i=0;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}set(e,t=0){return this.array.set(e,t),this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}dispose(){this.dispatchEvent({type:`dispose`})}};Object.assign(Wt.prototype,Ut),Wt.prototype.isBufferAttribute=!0;function Gt(){}var Kt=class extends Wt{constructor(e,t,n){super(new Uint16Array(e),t,n)}},qt=class extends Wt{constructor(e,t,n){super(new Uint32Array(e),t,n)}},M=class extends Wt{constructor(e,t,n){super(new Float32Array(e),t,n)}},Jt=class e extends Wt{constructor(e,t,n,r=1){super(e,t,n),this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(){return new e(this.array,this.itemSize).copy(this)}};Jt.prototype.isInstancedBufferAttribute=!0;var Yt=class extends yt{constructor(e,t){super(),this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=zt,this.updateRanges=[],this.version=0,this.uuid=a(),this.onUploadCallback=Gt}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}set(e,t=0){return this.array.set(e,t),this}onUpload(e){return this.onUploadCallback=e,this}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0;r<this.stride;r++)this.array[e+r]=t.array[n+r];return this}clone(){return new this.constructor(new this.array.constructor(this.array),this.stride).copy(this)}dispose(){this.dispatchEvent({type:`dispose`})}};Yt.prototype.isInterleavedBuffer=!0;var Xt=class e extends Yt{constructor(e,t,n=1){super(e,t),this.meshPerAttribute=n}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}clone(){return new e(new this.array.constructor(this.array),this.stride,this.meshPerAttribute)}};Xt.prototype.isInstancedInterleavedBuffer=!0;var Zt=class{constructor(e,t,n,r=!1){this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}_idx(e,t){return e*this.data.stride+this.offset+t}clone(){let e=new this.array.constructor(this.count*this.itemSize);for(let t=0;t<this.count;t++)for(let n=0;n<this.itemSize;n++)e[t*this.itemSize+n]=this.array[this._idx(t,n)];return new Wt(e,this.itemSize,this.normalized)}};Object.assign(Zt.prototype,Ut),Zt.prototype.isInterleavedBufferAttribute=!0;var Qt=0,$t=new j,en=new _e,tn=new D,nn=new je,rn=new k,an=new k;function on(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}var N=class e extends yt{constructor(){super(),Object.defineProperty(this,"id",{value:Qt++}),this.uuid=a(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(on(e)?qt:Kt)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this.attributesVersion=(this.attributesVersion||0)+1,this}deleteAttribute(e){return delete this.attributes[e],this.attributesVersion=(this.attributesVersion||0)+1,this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;n!==void 0&&(n.applyNormalMatrix(en.getNormalMatrix(e)),n.needsUpdate=!0);let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return this.applyMatrix4($t.makeRotationFromQuaternion(e))}rotateX(e){return this.applyMatrix4($t.makeRotationX(e))}rotateY(e){return this.applyMatrix4($t.makeRotationY(e))}rotateZ(e){return this.applyMatrix4($t.makeRotationZ(e))}translate(e,t,n){return this.applyMatrix4($t.makeTranslation(e,t,n))}scale(e,t,n){return this.applyMatrix4($t.makeScale(e,t,n))}lookAt(e){return $t.lookAt(e,rn.set(0,0,0),new k(0,1,0)),tn.setFromRotationMatrix($t),this.applyQuaternion(tn)}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(an).negate(),this.translate(an.x,an.y,an.z)}setFromPoints(e){let t=[];for(let n of e)t.push(n.x,n.y,n.z||0);return this.setAttribute(`position`,new M(t,3))}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new je);let e=this.attributes.position;if(e===void 0){this.boundingBox.makeEmpty();return}this.boundingBox.setFromBufferAttribute(e)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Fe);let e=this.attributes.position;if(e===void 0){this.boundingSphere.makeEmpty();return}let t=this.boundingSphere.center;nn.setFromBufferAttribute(e).getCenter(t);let n=0;for(let r=0;r<e.count;r++)n=Math.max(n,t.distanceToSquared(rn.fromBufferAttribute(e,r)));this.boundingSphere.radius=Math.sqrt(n)}computeTangents(){let e=this.index,t=this.attributes.position,n=this.attributes.normal,r=this.attributes.uv;if(e===null||t===void 0||n===void 0||r===void 0){console.error(`BufferGeometry.computeTangents(): missing required attributes (index, position, normal or uv)`);return}let i=t.count;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new Wt(new Float32Array(4*i),4));let a=this.getAttribute(`tangent`),o=[],s=[];for(let e=0;e<i;e++)o[e]=new k,s[e]=new k;let c=new k,l=new k,u=new k,d=new E,f=new E,p=new E,m=new k,h=new k,g=(e,n,i)=>{c.fromBufferAttribute(t,e),l.fromBufferAttribute(t,n),u.fromBufferAttribute(t,i),d.fromBufferAttribute(r,e),f.fromBufferAttribute(r,n),p.fromBufferAttribute(r,i),l.sub(c),u.sub(c),f.sub(d),p.sub(d);let a=1/(f.x*p.y-p.x*f.y);isFinite(a)&&(m.copy(l).multiplyScalar(p.y).addScaledVector(u,-f.y).multiplyScalar(a),h.copy(u).multiplyScalar(f.x).addScaledVector(l,-p.x).multiplyScalar(a),o[e].add(m),o[n].add(m),o[i].add(m),s[e].add(h),s[n].add(h),s[i].add(h))},_=this.groups.length?this.groups:[{start:0,count:e.count}];for(let t of _)for(let n=t.start;n<t.start+t.count;n+=3)g(e.getX(n),e.getX(n+1),e.getX(n+2));let v=new k,y=new k,b=new k,x=new k,S=e=>{y.fromBufferAttribute(n,e),b.copy(y);let t=o[e];v.copy(t).sub(y.multiplyScalar(y.dot(t))).normalize(),x.crossVectors(b,t);let r=x.dot(s[e])<0?-1:1;a.setXYZW(e,v.x,v.y,v.z,r)};for(let t of _)for(let n=t.start;n<t.start+t.count;n++)S(e.getX(n))}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t===void 0)return;let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Wt(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0;e<n.count;e++)n.setXYZ(e,0,0,0);let r=new k,i=new k,a=new k,o=new k,s=new k,c=new k,l=new k,u=new k;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),o.subVectors(a,i),s.subVectors(r,i),o.cross(s),c.fromBufferAttribute(n,f),l.fromBufferAttribute(n,p),u.fromBufferAttribute(n,m),c.add(o),l.add(o),u.add(o),n.setXYZ(f,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z),n.setXYZ(m,u.x,u.y,u.z)}else for(let e=0,c=t.count;e<c;e+=3)r.fromBufferAttribute(t,e),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),o.subVectors(a,i),s.subVectors(r,i),o.cross(s),n.setXYZ(e,o.x,o.y,o.z),n.setXYZ(e+1,o.x,o.y,o.z),n.setXYZ(e+2,o.x,o.y,o.z);this.normalizeNormals(),n.needsUpdate=!0}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)rn.fromBufferAttribute(e,t).normalize(),e.setXYZ(t,rn.x,rn.y,rn.z)}toNonIndexed(){if(this.index===null)return console.warn(`BufferGeometry.toNonIndexed(): geometry is already non-indexed.`),this;let t=new e,n=this.index,r=e=>{let t=e.itemSize,r=new e.array.constructor(n.count*t);for(let i=0;i<n.count;i++){let a=n.getX(i);for(let n=0;n<t;n++)r[i*t+n]=e.array[e._idx(a,n)]}return new Wt(r,t,e.normalized)};for(let e in this.attributes)t.setAttribute(e,r(this.attributes[e]));for(let e in this.morphAttributes)t.morphAttributes[e]=this.morphAttributes[e].map(r);t.morphTargetsRelative=this.morphTargetsRelative;for(let e of this.groups)t.addGroup(e.start,e.count,e.materialIndex);return t}clone(){return new e().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.name=e.name,e.index!==null&&this.setIndex(e.index.clone());for(let t in e.attributes)this.setAttribute(t,e.attributes[t].clone());for(let t in e.morphAttributes)this.morphAttributes[t]=e.morphAttributes[t].map(e=>e.clone());this.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)this.addGroup(t.start,t.count,t.materialIndex);return e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}};N.prototype.isBufferGeometry=!0;var sn=class e extends N{constructor(){super(),this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}clone(){return new e().copy(this)}};sn.prototype.isInstancedBufferGeometry=!0;var cn=class extends It{constructor(e=new N,t=null){super(),this.type=`Mesh`,this.geometry=e,this.material=t,this.count=1}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}};cn.prototype.isMesh=!0;var ln=new j,un=new je,dn=new Fe,fn=class e extends cn{constructor(e,t,n){super(e,t),this.type=`InstancedMesh`,this.instanceMatrix=new Jt(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,ln.identity())}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}setMatrixAt(e,t){t.toArray(this.instanceMatrix.array,e*16)}getColorAt(e,t){return t.fromArray(this.instanceColor.array,e*3)}setColorAt(e,t){this.instanceColor===null&&(this.instanceColor=new Jt(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3)}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new je),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let t=0;t<this.count;t++)this.getMatrixAt(t,ln),un.copy(e.boundingBox).applyMatrix4(ln),this.boundingBox.union(un)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Fe),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let t=0;t<this.count;t++)this.getMatrixAt(t,ln),dn.copy(e.boundingSphere).applyMatrix4(ln),this.boundingSphere.union(dn)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),e.instanceColor!==null&&(this.instanceColor=e.instanceColor.clone()),this.count=e.count,e.boundingBox!==null&&(this.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(this.boundingSphere=e.boundingSphere.clone()),this}clone(t){return new e(this.geometry,this.material,this.count).copy(this,t)}dispose(){this.dispatchEvent({type:`dispose`})}};fn.prototype.isInstancedMesh=!0;var pn=new k,mn=new E,hn=new E,gn=class extends It{constructor(){super(),this.type=`Camera`,this.matrixWorldInverse=new j,this.projectionMatrix=new j,this.projectionMatrixInverse=new j,this.coordinateSystem=re,this.reversedDepth=!0}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this.reversedDepth=e.reversedDepth,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}};gn.prototype.isCamera=!0;function _n(e,t,n,r,i,a,o){e.view===null&&(e.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1});let s=e.view;s.enabled=!0,s.fullWidth=t,s.fullHeight=n,s.offsetX=r,s.offsetY=i,s.width=a,s.height=o,e.updateProjectionMatrix()}var vn=class extends gn{constructor(e=50,t=1,n=.1,r=2e3){super(),this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.infiniteFar=!1,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.infiniteFar=e.infiniteFar,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=r*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){return .5*this.getFilmHeight()/Math.tan(n*.5*this.fov)}getEffectiveFOV(){return r*2*Math.atan(Math.tan(n*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){pn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(pn.x,pn.y).multiplyScalar(-e/pn.z),pn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(pn.x,pn.y).multiplyScalar(-e/pn.z)}getViewSize(e,t){return this.getViewBounds(e,mn,hn),t.subVectors(hn,mn)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,_n(this,e,t,n,r,i,a)}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(n*.5*this.fov)/this.zoom,r=2*t,i=this.aspect*r,a=-.5*i,o=this.view;if(o!==null&&o.enabled){let e=o.fullWidth,n=o.fullHeight;a+=o.offsetX*i/e,t-=o.offsetY*r/n,i*=o.width/e,r*=o.height/n}let s=this.filmOffset;s!==0&&(a+=e*s/this.getFilmWidth());let c=this.infiniteFar?1/0:this.far;this.projectionMatrix.makePerspective(a,a+i,t,t-r,e,c,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}};vn.prototype.isPerspectiveCamera=!0;var yn=class extends gn{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){_n(this,e,t,n,r,i,a)}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t,c=this.view;if(c!==null&&c.enabled){let e=(this.right-this.left)/c.fullWidth/this.zoom,t=(this.top-this.bottom)/c.fullHeight/this.zoom;i+=e*c.offsetX,a=i+e*c.width,o-=t*c.offsetY,s=o-t*c.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}};yn.prototype.isOrthographicCamera=!0;function bn(e,t,n,r,i){t&&e.setIndex(t),e.setAttribute(`position`,new M(n,3)),e.setAttribute(`normal`,new M(r,3)),e.setAttribute(`uv`,new M(i,2))}var xn=class extends N{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++)p.push(n*u-i,-t,0),m.push(0,0,1),h.push(n/o,1-e/s)}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a,r,i,a)}bn(this,f,p,m,h)}},Sn=class extends N{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a},r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let o=[],s=[],c=[],l=[],u=0,d=0,f=new k,p=(e,t,n,r,i,a,p,m,h,g,_)=>{let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,ee=g+1,te=0,w=0;for(let a=0;a<ee;a++){let o=a*y-x;for(let u=0;u<C;u++){let d=u*v-b;f[e]=d*r,f[t]=o*i,f[n]=S,s.push(f.x,f.y,f.z),f[e]=0,f[t]=0,f[n]=m>0?1:-1,c.push(f.x,f.y,f.z),l.push(u/h,1-a/g),te++}}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=u,r=n+t+C*e,i=n+t+C*(e+1),a=n+(t+1)+C*(e+1),s=n+(t+1)+C*e;o.push(r,i,s,i,a,s),w+=6}this.addGroup(d,w,_),d+=w,u+=te};p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),bn(this,o,s,c,l)}},Cn=class extends N{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=[],d=[],f=[],p=[],m=new k;for(let u=0;u<=n;u++){let h=[],g=u/n,_=0;u===0&&a===0?_=.5/t:u===n&&s===Math.PI&&(_=-.5/t);for(let n=0;n<=t;n++){let s=n/t,l=Math.sin(a+g*o);m.set(-e*Math.cos(r+s*i)*l,e*Math.cos(a+g*o),e*Math.sin(r+s*i)*l),d.push(m.x,m.y,m.z),m.normalize(),f.push(m.x,m.y,m.z),p.push(s+_,1-g),h.push(c++)}l.push(h)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&u.push(t,i,c),(e!==n-1||s<Math.PI)&&u.push(i,o,c)}bn(this,u,d,f,p)}},wn=class extends N{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s},r=Math.floor(r),i=Math.floor(i);let c=[],l=[],u=[],d=[],f=[],p=n/2,m=0,h=0,g=new k;{let a=0,_=(t-e)/n;for(let a=0;a<=i;a++){let c=[],h=a/i,v=h*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,a=Math.sin(i),f=Math.cos(i);l.push(v*a,-h*n+p,v*f),g.set(a,_,f).normalize(),u.push(g.x,g.y,g.z),d.push(t,1-h),c.push(m++)}f.push(c)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let o=f[r][n],s=f[r+1][n],l=f[r+1][n+1],u=f[r][n+1];(e>0||r!==0)&&(c.push(o,s,u),a+=3),(t>0||r!==i-1)&&(c.push(s,l,u),a+=3)}this.addGroup(h,a,0),h+=a}let _=n=>{let i=m,a=n===!0?e:t,f=n===!0?1:-1,g=0;for(let e=1;e<=r;e++)l.push(0,p*f,0),u.push(0,f,0),d.push(.5,.5),m++;let _=m;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);l.push(a*i,p*f,a*n),u.push(0,f,0),d.push(n*.5+.5,i*.5*f+.5),m++}for(let e=0;e<r;e++){let t=i+e,r=_+e;n===!0?c.push(r,r+1,t):c.push(r+1,r,t),g+=3}this.addGroup(h,g,n===!0?1:2),h+=g};a===!1&&(e>0&&_(!0),t>0&&_(!1)),bn(this,c,l,u,d)}},Tn=class extends wn{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}},En=class extends N{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[0,0,0],o=[0,0,1],s=[.5,.5];for(let i=0;i<=t;i++){let c=n+i/t*r,l=e*Math.cos(c),u=e*Math.sin(c);a.push(l,u,0),o.push(0,0,1),s.push((l/e+1)/2,(u/e+1)/2)}for(let e=1;e<=t;e++)i.push(e,e+1,0);bn(this,i,a,o,s)}},Dn=class extends N{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new k,f=new k;for(let s=0;s<=n;s++){let p=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;d.set((e+t*Math.cos(p))*Math.cos(o),(e+t*Math.cos(p))*Math.sin(o),t*Math.sin(p)),c.push(d.x,d.y,d.z),f.set(e*Math.cos(o),e*Math.sin(o),0),d.sub(f).normalize(),l.push(d.x,d.y,d.z),u.push(a/r,s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=r+1,i=n*e+t-1,a=n*(e-1)+t-1,o=n*(e-1)+t,c=n*e+t;s.push(i,a,c,a,o,c)}bn(this,s,c,l,u)}},On=class extends N{constructor(e=[new E(0,-.5),new E(.5,0),new E(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=Math.max(0,Math.min(Math.PI*2,r));let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new k,d=new k,f=new k,p=e.length;for(let t=0;t<=p-1;t++)if(t===0){let t=e[1].x-e[0].x,n=e[1].y-e[0].y;u.set(n,-t,0),f.copy(u),u.normalize(),s.push(u.x,u.y,u.z)}else if(t===p-1)s.push(f.x,f.y,f.z);else{let n=e[t+1].x-e[t].x,r=e[t+1].y-e[t].y;u.set(r,-n,0),d.copy(u),u.add(f).normalize(),s.push(u.x,u.y,u.z),f.copy(d)}for(let i=0;i<=t;i++){let u=n+i*l*r,d=Math.sin(u),f=Math.cos(u);for(let n=0;n<=p-1;n++)a.push(e[n].x*d,e[n].y,e[n].x*f),o.push(i/t,n/(p-1)),c.push(s[3*n]*d,s[3*n+1],s[3*n]*f)}for(let e=0;e<t;e++)for(let t=0;t<p-1;t++){let n=t+e*p,r=n,a=n+p,o=n+p+1,s=n+1;i.push(r,a,s,o,s,a)}this.setIndex(i),this.setAttribute(`position`,new M(a,3)),this.setAttribute(`uv`,new M(o,2)),this.setAttribute(`normal`,new M(c,3))}},kn=e=>Math.atan2(e.z,-e.x),An=e=>Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z)),jn=class extends N{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[],o=e=>i.push(e.x,e.y,e.z),s=(t,n)=>n.set(e[t*3],e[t*3+1],e[t*3+2]),c=(e,t,n,r)=>{let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)a[r][e]=e===0&&r===i?o:o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(o(a[e][n+1]),o(a[e+1][n]),o(a[e][n])):(o(a[e][n+1]),o(a[e+1][n+1]),o(a[e+1][n]))}},l=new k,u=new k,d=new k;for(let e=0;e<t.length;e+=3)s(t[e],l),s(t[e+1],u),s(t[e+2],d),c(l,u,d,r);let f=new k;for(let e=0;e<i.length;e+=3)f.fromArray(i,e).normalize().multiplyScalar(n),i[e]=f.x,i[e+1]=f.y,i[e+2]=f.z;for(let e=0;e<i.length;e+=3)f.fromArray(i,e),a.push(kn(f)/2/Math.PI+.5,1-(An(f)/Math.PI+.5));let p=new k,m=new k,h=new k,g=new k,_=new E,v=new E,y=new E,b=(e,t,n,r)=>{r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)};for(let e=0,t=0;e<i.length;e+=9,t+=6){p.fromArray(i,e),m.fromArray(i,e+3),h.fromArray(i,e+6),_.fromArray(a,t),v.fromArray(a,t+2),y.fromArray(a,t+4),g.copy(p).add(m).add(h).divideScalar(3);let n=kn(g);b(_,t,p,n),b(v,t+2,m,n),b(y,t+4,h,n)}for(let e=0;e<a.length;e+=6){let t=a[e],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}this.setAttribute(`position`,new M(i,3)),this.setAttribute(`normal`,new M(i.slice(),3)),this.setAttribute(`uv`,new M(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals()}},Mn=(1+Math.sqrt(5))/2,Nn=[-1,Mn,0,1,Mn,0,-1,-Mn,0,1,-Mn,0,0,-1,Mn,0,1,Mn,0,-1,-Mn,0,1,-Mn,Mn,0,-1,Mn,0,1,-Mn,0,-1,-Mn,0,1],Pn=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],Fn=class extends jn{constructor(e=1,t=0){super(Nn,Pn,e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}},In=class extends N{constructor(e,t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=[],s=[],c=[],l=[],u=new k,d=new k,f=new k,p=i=>{e.getPointAt(i/t,u);let c=a.normals[i],l=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);d.set(a*c.x+i*l.x,a*c.y+i*l.y,a*c.z+i*l.z).normalize(),s.push(d.x,d.y,d.z),f.copy(u).addScaledVector(d,n),o.push(f.x,f.y,f.z)}};for(let e=0;e<t;e++)p(e);p(i===!1?t:0);for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.push(e/t,n/r);for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=r+1,i=n*(e-1)+(t-1),a=n*e+(t-1),o=n*e+t,s=n*(e-1)+t;l.push(i,a,s,a,o,s)}this.setIndex(l),this.setAttribute(`position`,new M(o,3)),this.setAttribute(`normal`,new M(s,3)),this.setAttribute(`uv`,new M(c,2))}},Ln=new k;function Rn(e,t,n,r,i,a){let o=2*Math.PI*i/4,s=Math.max(a-2*i,0),c=Math.PI/4;Ln.copy(t),Ln[r]=0,Ln.normalize();let l=.5*o/(o+s),u=1-Ln.angleTo(e)/c;return Math.sign(Ln[n])===1?u*l:s/(o+s)+l+l*(1-u)}var zn=class extends Sn{constructor(e=1,t=1,n=1,r=2,i=.1){if(r=r*2+1,i=Math.min(e/2,t/2,n/2,i),super(1,1,1,r,r,r),this.type=`RoundedBoxGeometry`,this.parameters={width:e,height:t,depth:n,segments:r,radius:i},r===1)return;let a=this.toNonIndexed();this.index=null,this.attributes.position=a.attributes.position,this.attributes.normal=a.attributes.normal,this.attributes.uv=a.attributes.uv;let o=new k,s=new k,c=new k,l=new k(e,t,n).divideScalar(2).subScalar(i),u=this.attributes.position.array,d=this.attributes.normal.array,f=this.attributes.uv.array,p=u.length/3/6,m=.5/r;for(let r=0,a=0;r<u.length/3;r++,a+=3){o.fromArray(u,a),s.copy(o),s.x-=Math.sign(s.x)*m,s.y-=Math.sign(s.y)*m,s.z-=Math.sign(s.z)*m,s.normalize(),u[a]=l.x*Math.sign(o.x)+s.x*i,u[a+1]=l.y*Math.sign(o.y)+s.y*i,u[a+2]=l.z*Math.sign(o.z)+s.z*i,d[a]=s.x,d[a+1]=s.y,d[a+2]=s.z;let h=r*2;switch(Math.floor(r/p)){case 0:c.set(1,0,0),f[h]=Rn(c,s,`z`,`y`,i,n),f[h+1]=1-Rn(c,s,`y`,`z`,i,t);break;case 1:c.set(-1,0,0),f[h]=1-Rn(c,s,`z`,`y`,i,n),f[h+1]=1-Rn(c,s,`y`,`z`,i,t);break;case 2:c.set(0,1,0),f[h]=1-Rn(c,s,`x`,`z`,i,e),f[h+1]=Rn(c,s,`z`,`x`,i,n);break;case 3:c.set(0,-1,0),f[h]=1-Rn(c,s,`x`,`z`,i,e),f[h+1]=1-Rn(c,s,`z`,`x`,i,n);break;case 4:c.set(0,0,1),f[h]=1-Rn(c,s,`x`,`y`,i,e),f[h+1]=1-Rn(c,s,`y`,`x`,i,t);break;case 5:c.set(0,0,-1),f[h]=Rn(c,s,`x`,`y`,i,e),f[h+1]=1-Rn(c,s,`y`,`x`,i,t)}}}};function Bn(e){let t=e[0],n=t.array.constructor,r=t.itemSize,i=t.normalized,a=0;for(let t of e){if(t.array.constructor!==n||t.itemSize!==r||t.normalized!==i)return console.error(`mergeAttributes(): attributes differ in array type, itemSize or normalized.`),null;a+=t.count*r}let o=new n(a),s=0;for(let t of e){if(t.isInterleavedBufferAttribute)for(let e=0;e<t.count;e++)for(let n=0;n<r;n++)o[s+e*r+n]=t.array[t._idx(e,n)];else o.set(t.array.subarray(0,t.count*r),s);s+=t.count*r}let c=new Wt(o,r,i);return c.gpuType=t.gpuType===void 0?c.gpuType:t.gpuType,c}function Vn(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i={},a=new N,o=0;for(let s=0;s<e.length;s++){let c=e[s];if(n!==(c.index!==null))return console.error(`mergeGeometries(): geometry ${s} index mismatch; all or none must be indexed.`),null;let l=0;for(let e in c.attributes){if(!r.has(e))return console.error(`mergeGeometries(): geometry ${s} has attribute "${e}" missing from geometry 0.`),null;(i[e]||=[]).push(c.attributes[e]),l++}if(l!==r.size)return console.error(`mergeGeometries(): geometry ${s} is missing attributes.`),null;if(t){let e=n?c.index.count:c.attributes.position.count;a.addGroup(o,e,s),o+=e}}if(n){let t=0,n=[];for(let r of e){let e=r.index;for(let r=0;r<e.count;r++)n.push(e.getX(r)+t);t+=r.attributes.position.count}a.setIndex(n)}for(let e in i){let t=Bn(i[e]);if(!t)return console.error(`mergeGeometries(): failed merging attribute "${e}".`),null;a.setAttribute(e,t)}let s=e.map(e=>e.userData).filter(e=>e&&Object.keys(e).length);return s.length&&(a.userData.mergedUserData=s),a}var Hn=t({GPU:()=>P,formatInfo:()=>Wn,sampleTypeOf:()=>Gn}),P={device:null,queue:null,adapter:null,context:null,canvas:null,format:`bgra8unorm`,features:new Set,limits:null,hasTimestamp:!1,hasFloat32Filterable:!1,encoder:null,frame:0,samplers:null,_submitHooks:[],async init({canvas:e=null,requiredLimits:t={},headless:n=!1}={}){if(!navigator.gpu)throw Error(`WebGPU is not available in this browser.`);let r=await navigator.gpu.requestAdapter({powerPreference:`high-performance`});if(!r)throw Error(`No WebGPU adapter found.`);this.adapter=r;let i=r.limits,a={maxSampledTexturesPerShaderStage:32,maxSamplersPerShaderStage:16,maxStorageBuffersPerShaderStage:10,maxStorageTexturesPerShaderStage:8,maxComputeWorkgroupStorageSize:32768,maxColorAttachmentBytesPerSample:64,maxStorageBuffersInVertexStage:4,maxStorageBuffersInFragmentStage:8,maxStorageTexturesInFragmentStage:4,maxBindingsPerBindGroup:1e3,maxBufferSize:1073741824,maxStorageBufferBindingSize:536870912,...t},o={};for(let e in a)i[e]!==void 0&&(o[e]=Math.min(a[e],i[e]));let s=[`float32-filterable`,`timestamp-query`,`rg11b10ufloat-renderable`,`float32-blendable`,`shader-f16`,`clip-distances`].filter(e=>r.features.has(e));this.features=new Set(s),this.hasTimestamp=this.features.has(`timestamp-query`),this.hasFloat32Filterable=this.features.has(`float32-filterable`);let c=await r.requestDevice({requiredFeatures:s,requiredLimits:o});return this.device=c,this.queue=c.queue,this.limits=c.limits,c.lost.then(e=>console.error(`WebGPU device lost:`,e.message)),c.addEventListener&&c.addEventListener(`uncapturederror`,e=>console.error(`WebGPU:`,e.error.message.split(`
`).slice(0,6).join(`
`))),e&&!n&&(this.canvas=e,this.context=e.getContext(`webgpu`),this.format=navigator.gpu.getPreferredCanvasFormat(),this.context.configure({device:c,format:this.format,alphaMode:`opaque`,usage:GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_DST})),this._createSamplers(),this},_createSamplers(){let e=this.device,t=t=>e.createSampler(t),n={magFilter:`linear`,minFilter:`linear`,mipmapFilter:`linear`};this.samplers={linearRepeat:t({...n,addressModeU:`repeat`,addressModeV:`repeat`,addressModeW:`repeat`}),linearClamp:t({...n,addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,addressModeW:`clamp-to-edge`}),linearMirror:t({...n,addressModeU:`mirror-repeat`,addressModeV:`mirror-repeat`,addressModeW:`mirror-repeat`}),anisoRepeat:t({...n,addressModeU:`repeat`,addressModeV:`repeat`,addressModeW:`repeat`,maxAnisotropy:8}),aniso4Repeat:t({...n,addressModeU:`repeat`,addressModeV:`repeat`,addressModeW:`repeat`,maxAnisotropy:4}),anisoClamp:t({...n,addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,maxAnisotropy:8}),nearestClamp:t({magFilter:`nearest`,minFilter:`nearest`,mipmapFilter:`nearest`,addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`,addressModeW:`clamp-to-edge`}),nearestRepeat:t({magFilter:`nearest`,minFilter:`nearest`,mipmapFilter:`nearest`,addressModeU:`repeat`,addressModeV:`repeat`,addressModeW:`repeat`}),shadow:t({magFilter:`linear`,minFilter:`linear`,compare:`less`,addressModeU:`clamp-to-edge`,addressModeV:`clamp-to-edge`})}},beginFrame(){return this.frame++,this.getEncoder()},getEncoder(){return this.encoder||=this.device.createCommandEncoder(),this.encoder},submit(){if(!this.encoder)return;let e=this._submitHooks;this._submitHooks=[];for(let t of e)t.before&&t.before(this.encoder);this.queue.submit([this.encoder.finish()]),this.encoder=null;for(let t of e)t.after&&t.after()},onSubmit(e,t){this._submitHooks.push({before:e,after:t})},_pending:new Set,syncCompiles:[],renderPipeline(e){return this._async(e,`render`)},computePipeline(e){return this._async(e,`compute`)},_async(e,t){let n={pipeline:null,label:e.label,desc:e,kind:t,failed:!1},r=Promise.resolve().then(()=>{if(!n.pipeline)return(t===`render`?this.device.createRenderPipelineAsync:this.device.createComputePipelineAsync).call(this.device,e).then(e=>{n.pipeline||=e,n.desc=null},t=>{n.failed=!0,console.error(`WebGPU: pipeline "${e.label}" failed: ${t.message.split(`
`).slice(0,6).join(`
`)}`)})}).finally(()=>this._pending.delete(r));return this._pending.add(r),n},ready(e){return e.pipeline||e.failed?e.pipeline:(this.syncCompiles.push(e.label),e.pipeline=e.kind===`render`?this.device.createRenderPipeline(e.desc):this.device.createComputePipeline(e.desc),e.pipeline)},async pipelinesReady(){for(;this._pending.size;)await Promise.all([...this._pending])},computePass(e,t,n){let r=this.getEncoder().beginComputePass({label:e,timestampWrites:n});t(r),r.end()}},Un={r8unorm:{bytes:1,sample:`float`},rg8unorm:{bytes:2,sample:`float`},rgba8unorm:{bytes:4,sample:`float`},"rgba8unorm-srgb":{bytes:4,sample:`float`},bgra8unorm:{bytes:4,sample:`float`},r16float:{bytes:2,sample:`float`},rg16float:{bytes:4,sample:`float`},rgba16float:{bytes:8,sample:`float`},rg11b10ufloat:{bytes:4,sample:`float`},r32float:{bytes:4,sample:`unfilterable-float`},rg32float:{bytes:8,sample:`unfilterable-float`},rgba32float:{bytes:16,sample:`unfilterable-float`},r32uint:{bytes:4,sample:`uint`},rg32uint:{bytes:8,sample:`uint`},rgba32uint:{bytes:16,sample:`uint`},r32sint:{bytes:4,sample:`sint`},r8uint:{bytes:1,sample:`uint`},rgba8uint:{bytes:4,sample:`uint`},depth32float:{bytes:4,sample:`depth`},depth24plus:{bytes:4,sample:`depth`},"depth24plus-stencil8":{bytes:4,sample:`depth`}};function Wn(e){let t=Un[e];if(!t)throw Error(`Unknown texture format `+e);return t}function Gn(e){let t=Wn(e).sample;return t===`unfilterable-float`&&P.hasFloat32Filterable?`float`:t}var Kn=0,qn=class{constructor(e={}){this.id=Kn++,this.label=e.label||e.name||`texture`+this.id,this.width=Math.max(1,e.width||1),this.height=Math.max(1,e.height||1),this.depth=Math.max(1,e.depth||(e.dimension===`cube`?6:1)),this.dimension=e.dimension||`2d`,this.format=e.format||`rgba8unorm`,this.mipsOption=e.mips??!1,this.sampleCount=e.sampleCount||1;let t=e.usage||[`sample`,`copyDst`];this.usageList=t,this.sampler=e.sampler||`linearClamp`,this.gpu=null,this.version=0,this._views=new Map,this.isTexture=!0,e.data&&(this.pendingData=e.data)}get mipLevelCount(){return this.mipsOption===!0?Math.floor(Math.log2(Math.max(this.width,this.height,this.dimension===`3d`?this.depth:1)))+1:typeof this.mipsOption==`number`?this.mipsOption:1}get usage(){let e=0;for(let t of this.usageList)e|={sample:GPUTextureUsage.TEXTURE_BINDING,render:GPUTextureUsage.RENDER_ATTACHMENT,storage:GPUTextureUsage.STORAGE_BINDING,copySrc:GPUTextureUsage.COPY_SRC,copyDst:GPUTextureUsage.COPY_DST}[t];return this.mipLevelCount>1&&(e|=GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.TEXTURE_BINDING),e}get isDepth(){return this.format.startsWith(`depth`)}get sampleType(){return Gn(this.format)}wgslType(e=this.defaultViewDimension){let t=this.sampleType;if(t===`depth`)return{"2d":`texture_depth_2d`,"2d-array":`texture_depth_2d_array`,cube:`texture_depth_cube`}[e];let n=t===`uint`?`u32`:t===`sint`?`i32`:`f32`;return`texture_${e.replace(`-`,`_`)}<${n}>`}get defaultViewDimension(){return this.dimension}getGPU(){return this.gpu||this._create(),this.gpu}_create(){let e=this.dimension===`3d`?`3d`:`2d`;if(this.gpu=P.device.createTexture({label:this.label,size:{width:this.width,height:this.height,depthOrArrayLayers:this.depth},dimension:e,format:this.format,mipLevelCount:this.mipLevelCount,sampleCount:this.sampleCount,usage:this.usage}),this._views.clear(),this.version++,this.pendingData){let e=this.pendingData;this.pendingData=null,this.upload(e)}}view(e=null){let t=this.getGPU(),n=e?JSON.stringify(e):``,r=this._views.get(n);return r||(r=t.createView({label:this.label+n,dimension:e?.dimension||this.defaultViewDimension,...e||{}}),this._views.set(n,r)),r}resize(e,t,n=this.depth){if(e=Math.max(1,Math.floor(e)),t=Math.max(1,Math.floor(t)),e===this.width&&t===this.height&&n===this.depth&&this.gpu)return!1;if(this.width=e,this.height=t,this.depth=n,this.gpu){let e=this.gpu;P.onSubmit(null,()=>e.destroy()),this.gpu=null}return this._create(),!0}upload(e,{mip:t=0,layer:n=0,layers:r=null,width:i=null,height:a=null,x:o=0,y:s=0}={}){if(!this.gpu){if(t===0&&n===0&&!i){this.pendingData=e,this.getGPU();return}this.getGPU()}let c=Wn(this.format).bytes,l=i||Math.max(1,this.width>>t),u=a||Math.max(1,this.height>>t),d=r||(this.dimension===`3d`?Math.max(1,this.depth>>t):this.depth-n),f=e instanceof ArrayBuffer?e:e.buffer,p=e instanceof ArrayBuffer?0:e.byteOffset;P.queue.writeTexture({texture:this.gpu,mipLevel:t,origin:{x:o,y:s,z:n}},f,{offset:p,bytesPerRow:l*c,rowsPerImage:u},{width:l,height:u,depthOrArrayLayers:d})}destroy(){this.gpu&&this.gpu.destroy(),this.gpu=null,this.version++}},Jn=class{constructor(e,t,{colors:n=[`rgba16float`],depth:r=null,label:i=`rt`,mips:a=!1,usage:o=[`sample`,`render`,`copySrc`,`copyDst`],depthUsage:s=[`sample`,`render`,`copySrc`,`copyDst`],scale:c=1}={}){this.label=i,this.width=Math.max(1,e|0),this.height=Math.max(1,t|0),this.scale=c,this.textures=n.map((e,t)=>{let n=typeof e==`string`?{format:e}:e;return new qn({label:`${i}.${n.name||t}`,width:this.width,height:this.height,format:n.format,mips:n.mips??a,usage:n.usage||o})}),this.depthTexture=r?new qn({label:i+`.depth`,width:this.width,height:this.height,format:r,usage:s}):null}get texture(){return this.textures[0]}get formats(){return this.textures.map(e=>e.format)}setSize(e,t){if(e=Math.max(1,e|0),t=Math.max(1,t|0),e===this.width&&t===this.height)return!1;this.width=e,this.height=t;for(let n of this.textures)n.resize(e,t);return this.depthTexture&&this.depthTexture.resize(e,t),!0}},Yn=0,Xn=class{constructor({label:e,count:t,type:n=`vec4f`,stride:r=null,data:i=null,usage:a=[]}){if(this.id=Yn++,this.label=e||`buffer`+this.id,this.count=t,this.type=n,this.stride=r||{f32:4,u32:4,i32:4,"atomic<u32>":4,"atomic<i32>":4,vec2f:8,vec2u:8,vec3f:16,vec4f:16,vec4u:16,vec4i:16,mat4x4f:64}[n],!this.stride)throw Error(`StorageBuffer ${this.label}: pass a stride for ${n}`);this.byteLength=Math.max(16,t*this.stride),this.extraUsage=a,this.gpu=null,this.version=0,this.pendingData=i,this.isStorageBuffer=!0}getGPU(){if(!this.gpu){let e=GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST|GPUBufferUsage.COPY_SRC;for(let t of this.extraUsage)e|={vertex:GPUBufferUsage.VERTEX,index:GPUBufferUsage.INDEX,indirect:GPUBufferUsage.INDIRECT,uniform:GPUBufferUsage.UNIFORM}[t];if(this.gpu=P.device.createBuffer({label:this.label,size:Math.ceil(this.byteLength/4)*4,usage:e}),this.version++,this.pendingData){let e=this.pendingData;this.pendingData=null,this.write(e)}}return this.gpu}write(e,t=0){if(!this.gpu){if(t===0){this.pendingData=e,this.getGPU();return}this.getGPU()}P.queue.writeBuffer(this.gpu,t,e.buffer||e,e.byteOffset||0,e.byteLength??void 0)}destroy(){this.gpu&&this.gpu.destroy(),this.gpu=null}},Zn={f32:{size:4,align:4,n:1},i32:{size:4,align:4,n:1,int:!0},u32:{size:4,align:4,n:1,uint:!0},vec2f:{size:8,align:8,n:2},vec3f:{size:12,align:16,n:3},vec4f:{size:16,align:16,n:4},vec2i:{size:8,align:8,n:2,int:!0},vec4i:{size:16,align:16,n:4,int:!0},vec2u:{size:8,align:8,n:2,uint:!0},vec4u:{size:16,align:16,n:4,uint:!0},mat3x3f:{size:48,align:16,n:12,mat3:!0},mat4x4f:{size:64,align:16,n:16}};function Qn(e){let t=/^(\w+)(?:\[(\d+)\])?$/.exec(e);if(!t||!Zn[t[1]])throw Error(`Unsupported uniform type `+e);let n=Zn[t[1]],r=t[2]?Number(t[2]):0;if(r&&n.align<16)throw Error(`uniform array ${e}: element must be 16-byte aligned (use vec4f)`);return{name:t[1],base:n,count:r}}function $n(e,t,n,r,i,a){let{base:o}=i,s=o.int?n:o.uint?t:e;if(typeof a==`number`||typeof a==`boolean`){s[r]=Number(a);return}if(a!=null){if(a.isMatrix4||a.isMatrix3){let t=a.elements;if(o.mat3){if(t.length===9)for(let n=0;n<3;n++)for(let i=0;i<3;i++)e[r+n*4+i]=t[n*3+i];else for(let n=0;n<3;n++)for(let i=0;i<3;i++)e[r+n*4+i]=t[n*4+i]}else for(let n=0;n<16;n++)e[r+n]=t[n];return}if(a.isColor){s[r]=a.r,s[r+1]=a.g,s[r+2]=a.b,o.n===4&&(s[r+3]=1);return}if(a.isVector2){s[r]=a.x,s[r+1]=a.y;return}if(a.isVector3){s[r]=a.x,s[r+1]=a.y,s[r+2]=a.z;return}if(a.isVector4||a.isQuaternion){s[r]=a.x,s[r+1]=a.y,s[r+2]=a.z,s[r+3]=a.w;return}if(ArrayBuffer.isView(a)||Array.isArray(a)){for(let e=0;e<Math.min(a.length,o.n);e++)s[r+e]=a[e];return}throw Error(`Cannot write uniform value `+a)}}var er=0,tr=class{constructor(e,t,{label:n}={}){this.structName=e,this.label=n||e,this.id=er++,this.layout={},this.fields={},this.order=[];let r=0,i=16;for(let e in t){let n=t[e],a=Array.isArray(n)?n[0]:n,o=Array.isArray(n)?n[1]:void 0,s=Qn(a),c=s.base.align;i=Math.max(i,c),r=Math.ceil(r/c)*c;let l=s.count?Math.ceil(s.base.size/16)*16:s.base.size,u=s.count?l*s.count:s.base.size;this.layout[e]={offset:r,type:s,typeStr:a,stride:l,size:u},this.order.push(e),this.fields[e]={value:o===void 0?nr(s):o},r+=u}this.byteLength=Math.max(16,Math.ceil(r/i)*i),this.data=new ArrayBuffer(this.byteLength),this.f32=new Float32Array(this.data),this.u32=new Uint32Array(this.data),this.i32=new Int32Array(this.data),this.buffer=null,this.version=0;let a=this;this.values=new Proxy({},{get:(e,t)=>a.fields[t]&&a.fields[t].value,set:(e,t,n)=>(a.set(t,n),!0)})}get wgsl(){let e=`struct ${this.structName} {\n`;for(let t of this.order){let{type:n}=this.layout[t];e+=n.count?`\t${t}: array<${n.name}, ${n.count}>,\n`:`\t${t}: ${n.name},\n`}return e+`};
`}set(e,t){let n=this.fields[e];if(!n)throw Error(`${this.structName}: no uniform ${e}`);n.value&&typeof n.value==`object`&&!Array.isArray(n.value)&&n.value.copy&&t&&t.constructor===n.value.constructor?n.value.copy(t):n.value=t}get(e){return this.fields[e].value}_pack(){this.onBeforePack&&this.onBeforePack(this);let{f32:e,u32:t,i32:n,fields:r}=this,i=this._plan||this._makePlan();for(let a=0;a<i.length;a++){let{name:o,o:s,type:c,stride:l,count:u,n:d}=i[a],f=r[o].value;if(typeof f==`number`){(c.base.int?n:c.base.uint?t:e)[s]=f;continue}if(u){if(!f)continue;if(typeof f[0]==`number`){let r=c.base.int?n:c.base.uint?t:e,i=Math.min(u,f.length/d);for(let e=0;e<i;e++){let t=s+e*l,n=e*d,i=Math.min(d,f.length-n);for(let e=0;e<i;e++)r[t+e]=f[n+e]}}else{let r=Math.min(u,f.length);for(let i=0;i<r;i++)$n(e,t,n,s+i*l,c,f[i])}}else $n(e,t,n,s,c,f)}}_makePlan(){return this._plan=this.order.map(e=>{let{offset:t,type:n,stride:r}=this.layout[e];return{name:e,o:t/4,type:n,stride:r/4,count:n.count,n:n.base.n}}),this._plan}getBuffer(){return this.buffer||(this.buffer=P.device.createBuffer({label:this.label,size:this.byteLength,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.STORAGE|GPUBufferUsage.COPY_DST}),this._last=new Uint32Array(this.byteLength/4),this._last.fill(4294967295)),this.buffer}upload(e){if(e!==void 0&&e===this._token&&this.buffer)return this.buffer;this._token=e;let t=this.getBuffer();this._pack();let n=this.u32,r=this._last,i=!1;for(let e=0;e<n.length;e++)if(n[e]!==r[e]){i=!0;break}return i&&(r.set(n),P.queue.writeBuffer(t,0,this.data)),t}};function nr(e){return e.count?null:e.base.n===1?0:Array(e.base.n).fill(0)}var rr=[[`smpLinearRepeat`,`linearRepeat`,`filtering`],[`smpLinearClamp`,`linearClamp`,`filtering`],[`smpLinearMirror`,`linearMirror`,`filtering`],[`smpAnisoRepeat`,`anisoRepeat`,`filtering`],[`smpAnisoClamp`,`anisoClamp`,`filtering`],[`smpAniso4Repeat`,`aniso4Repeat`,`filtering`],[`smpNearestClamp`,`nearestClamp`,`non-filtering`],[`smpNearestRepeat`,`nearestRepeat`,`non-filtering`],[`smpShadow`,`shadow`,`comparison`]],ir=0,ar=class{constructor({name:e,deps:t=[],code:n=``,bindings:r={},uniforms:i=null,uniformName:a=null}){this.id=ir++,this.name=e||`module`+this.id,this.deps=t.filter(Boolean),this.code=n,this.bindings={...r},i&&(this.bindings[a||or(i.structName)]={uniform:i}),this.isShaderModule=!0}};function or(e){return e[0].toLowerCase()+e.slice(1)}function sr(e){let t=[],n=new Set,r=e=>{if(e&&!n.has(e)){n.add(e);for(let t of e.deps)r(t);t.push(e)}};for(let t of e)r(t);return t}function cr(e,t={}){let n=e.split(`
`),r=[],i=[],a=()=>i.length===0||i[i.length-1].active,o=e=>{e=e.trim();let n;if(n=/^!\s*(\w+)$/.exec(e))return!lr(t[n[1]]);if(n=/^(\w+)\s*(==|!=|>=|<=|>|<)\s*([\w.'"-]+)$/.exec(e)){let e=t[n[1]],r=n[3].replace(/^['"]|['"]$/g,``);switch(!isNaN(Number(r))&&typeof e==`number`&&(r=Number(r)),n[2]){case`==`:return e==r;case`!=`:return e!=r;case`>=`:return e>=r;case`<=`:return e<=r;case`>`:return e>r;case`<`:return e<r}}return/\|\|/.test(e)?e.split(`||`).some(e=>o(e)):/&&/.test(e)?e.split(`&&`).every(e=>o(e)):lr(t[e])};for(let e of n){let n=e.trim(),s;if(s=/^#(if|ifdef|ifndef)\s+(.*)$/.exec(n)){let e=a(),n;n=s[1]===`ifdef`?t[s[2].trim()]!==void 0:s[1]===`ifndef`?t[s[2].trim()]===void 0:o(s[2]),i.push({active:e&&n,taken:n,parent:e});continue}if(s=/^#elif\s+(.*)$/.exec(n)){let e=i[i.length-1],t=!e.taken&&o(s[1]);e.active=e.parent&&t,e.taken=e.taken||t;continue}if(n===`#else`){let e=i[i.length-1];e.active=e.parent&&!e.taken,e.taken=!0;continue}if(n===`#endif`){i.pop();continue}a()&&r.push(e)}if(i.length)throw Error(`preprocess: unterminated #if`);return r.join(`
`)}function lr(e){return e!=null&&e!==!1&&e!==0&&e!==`0`}function ur(e){return typeof e==`function`?e():e}function dr(e,t,n){let r=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,i=n===`compute`?GPUShaderStage.COMPUTE:r;if(t.uniform){let n=t.uniform;return{layout:{visibility:i,buffer:{type:`uniform`}},decl:`var<uniform> ${e}: ${n.structName};`,struct:n}}if(t.uniformBuffer)return{layout:{visibility:i,buffer:{type:`uniform`}},decl:`var<uniform> ${e}: ${t.wgslType};`};if(t.storage){let a=ur(t.storage),o=t.access||`read`,s=t.wgslType||`array<${t.type||a.type}>`;return{layout:{visibility:n===`compute`?i:o===`read`?r:GPUShaderStage.FRAGMENT,buffer:{type:o===`read`?`read-only-storage`:`storage`}},decl:`var<storage, ${o===`read`?`read`:`read_write`}> ${e}: ${s};`}}if(t.storageTexture){let r=ur(t.storageTexture),a=t.access||`write`,o=t.viewDimension||t.view?.dimension||r.defaultViewDimension;return{layout:{visibility:n===`compute`?i:GPUShaderStage.FRAGMENT,storageTexture:{access:a===`write`?`write-only`:a===`read`?`read-only`:`read-write`,format:r.format,viewDimension:o}},decl:`var ${e}: texture_storage_${o.replace(`-`,`_`)}<${r.format}, ${a}>;`}}if(t.texture){let n=ur(t.texture),r=t.viewDimension||t.view?.dimension||n.defaultViewDimension,a=t.sampleType||n.sampleType,o=t.wgslType||n.wgslType(r);return t.sampleType===`unfilterable-float`&&n.isDepth&&(o=`texture_${r.replace(`-`,`_`)}<f32>`),{layout:{visibility:i,texture:{sampleType:a,viewDimension:r,multisampled:n.sampleCount>1}},decl:`var ${e}: ${o};`}}if(t.sampler)return{layout:{visibility:i,sampler:{type:t.samplerType||`filtering`}},decl:`var ${e}: ${t.samplerType===`comparison`?`sampler_comparison`:`sampler`};`};throw Error(`binding ${e}: unknown spec`)}function fr(e){if(e.uniform)return{buffer:e.uniform.getBuffer()};if(e.uniformBuffer)return{buffer:ur(e.uniformBuffer)};if(e.storage){let t=ur(e.storage),n=t.getGPU?t.getGPU():t;return e.offset===void 0?{buffer:n}:{buffer:n,offset:e.offset,size:e.size}}if(e.storageTexture)return ur(e.storageTexture).view(e.view||{dimension:e.viewDimension||ur(e.storageTexture).defaultViewDimension,mipLevelCount:1,baseMipLevel:e.mip||0});if(e.texture){let t=ur(e.texture);return e.view||e.viewDimension?t.view({...e.view||{},dimension:e.viewDimension||e.view.dimension}):t.view()}if(e.sampler)return typeof e.sampler==`string`?P.samplers[e.sampler]:e.sampler;throw Error(`unknown binding`)}var pr=0,mr=1,hr=2,gr=3,_r=4;function vr(e){return e.uniform?pr:e.uniformBuffer?mr:e.storage?hr:e.storageTexture||e.texture?gr:_r}var yr=4,br=new Map;function xr(e,t){let n=JSON.stringify(e),r=br.get(n);return r||(r=P.device.createBindGroupLayout({label:t,entries:e}),br.set(n,r)),r}var Sr=class{constructor(e,t,n=`bindings`,r=null,i=null){if(this.label=n,this.stage=t,this.names=Object.keys(e),this.specs=e,this.described=this.names.map(n=>dr(n,e[n],t)),r)for(let e=0;e<this.names.length;e++){let t=this.described[e].layout,n=r[this.names[e]];n===`fragment`&&t.visibility&GPUShaderStage.FRAGMENT&&(t.visibility=GPUShaderStage.FRAGMENT),n===`vertex`&&t.visibility&GPUShaderStage.VERTEX&&(t.visibility=GPUShaderStage.VERTEX)}if(i)for(let e=0;e<this.names.length;e++){let t=this.described[e];i.has(this.names[e])&&(t.layout.buffer={type:`read-only-storage`},t.decl=t.decl.replace(/^var<uniform>/,`var<storage, read>`))}this.layout=xr(this.described.map((e,t)=>({binding:t,...e.layout})),n),this.group=null;let a=this.names.length;this._specs=this.names.map(t=>e[t]),this._kinds=this._specs.map(vr),this._blocks=this._specs.filter(e=>e.uniform).map(e=>e.uniform),this._objs=Array(a).fill(null),this._vers=Array(a).fill(0),this._entry=null,this._cache=[],this._token=null}declarations(e){return this.described.map((t,n)=>`@group(${e}) @binding(${n}) ${t.decl}`).join(`
`)}structs(){let e=[];for(let t of this.described)t.struct&&!e.includes(t.struct)&&e.push(t.struct);return e}getBindGroup(e){if(e!==void 0&&e===this._token&&this.group)return this.group;this._token=e;let t=this._specs,n=this._kinds,r=this._objs,i=this._vers,a=t.length;for(let e=0;e<a;e++){let a=t[e],o=null,s=0;switch(n[e]){case pr:o=a.uniform;break;case mr:o=ur(a.uniformBuffer);break;case hr:o=ur(a.storage),o.getGPU&&(o.getGPU(),s=o.version);break;case gr:o=ur(a.storageTexture||a.texture),o&&o.getGPU&&(o.getGPU(),s=o.version);break;default:o=a.sampler}r[e]=o,i[e]=s}let o=this._blocks;for(let t=0;t<o.length;t++)o[t].upload(e);if(this._entry&&this._matches(this._entry))return this.group;let s=this._cache;for(let e=0;e<s.length;e++){let t=s[e];if(t!==this._entry&&this._matches(t))return this._entry=t,this.group=t.group,this.group}let c=Array(a);for(let e=0;e<a;e++)c[e]={binding:e,resource:fr(t[e])};return this.group=P.device.createBindGroup({label:this.label,layout:this.layout,entries:c}),this._entry={objs:r.slice(),vers:i.slice(),group:this.group},s.unshift(this._entry),s.length>yr&&s.pop(),this.group}_matches(e){let t=this._objs,n=this._vers,r=e.objs,i=e.vers;for(let e=0;e<t.length;e++)if(t[e]!==r[e]||n[e]!==i[e])return!1;return!0}},Cr=null,wr=null;function Tr(e){Cr=e,wr=null}function Er(e){if(wr||={},!wr[e]){let t={frame:{uniform:Cr}};for(let[e,n,r]of rr)t[e]={sampler:n,samplerType:r};wr[e]=new Sr(t,e,`group0-`+e)}return wr[e]}var Dr=new WeakMap;function Or(e,t=`render`){if(e===Cr)return Er(t);let n=Dr.get(e);if(n||Dr.set(e,n={}),!n[t]){let r={frame:{uniform:e}};for(let[e,t,n]of rr)r[e]={sampler:t,samplerType:n};n[t]=new Sr(r,t,`group0-`+e.label)}return n[t]}function kr({modules:e=[],bindings:t={},code:n=``,defines:r={},stage:i=`render`,label:a=`shader`,header:o=``}){let s=sr(e),c={};for(let e of s)for(let t in e.bindings){if(c[t]&&c[t]!==e.bindings[t]&&!jr(c[t],e.bindings[t]))throw Error(`${a}: binding ${t} declared twice (${e.name})`);c[t]=e.bindings[t]}for(let e in t)c[e]=t[e];let l=null,u=null;if(i===`render`&&/@vertex\s+fn\s+vs\b/.test(n)){let e=``;for(let t of s)e+=t.code+`
`;let t=cr(e+n,r),i=Ar(t,`vs`),a=/@fragment\s+fn\s+fs\b/.test(t)?Ar(t,`fs`):null;l={};for(let e in c)!i.has(e)&&(!a||a.has(e))?l[e]=`fragment`:a&&!a.has(e)&&i.has(e)&&(l[e]=`vertex`);u=new Set;let o=P.limits||{},d=(o.maxUniformBuffersPerShaderStage||12)-2,f={vertex:o.maxStorageBuffersInVertexStage??4,fragment:o.maxStorageBuffersInFragmentStage??o.maxStorageBuffersPerShaderStage??8},p=(e,t)=>!l[e]||l[e]===t;for(let e of[`fragment`,`vertex`]){let t=Object.keys(c).filter(t=>c[t].uniform&&p(t,e)&&!u.has(t)),n=Object.keys(c).filter(t=>(c[t].storage||u.has(t))&&p(t,e)).length;t.sort((t,n)=>(l[t]===e?0:1)-(l[n]===e?0:1));let r=t.length;for(let i of t){if(r<=d||n>=f[e])break;u.add(i),n++,r--}}}let d=new Sr(c,i,a+`.g1`,l,u),f=Er(i),p=[...new Set([...f.structs(),...d.structs()])],m=``;P.features.has(`shader-f16`)&&r.F16&&(m+=`enable f16;
`),r.CLIP_DISTANCES&&(m+=`enable clip_distances;
`),/diagnostic\s*\(\s*off\s*,\s*derivative_uniformity/.test(o)||(m+=`diagnostic( off, derivative_uniformity );
`),m+=o,m+=p.map(e=>e.wgsl).join(`
`)+`
`,m+=f.declarations(0)+`
`,m+=d.declarations(1)+`
`;for(let e of s)m+=`// ---- ${e.name}\n${e.code}\n`;return m+=n,{code:cr(m,r),bindings:d,group0:f,modules:s}}function Ar(e,t){let n=new Map,r=/\bfn\s+([A-Za-z_]\w*)\s*\(/g,i;for(;i=r.exec(e);){let a=e.indexOf(`{`,i.index);if(a<0)break;let o=0,s=a;for(;s<e.length;s++){let t=e[s];if(t===`{`)o++;else if(t===`}`&&--o===0)break}(!/@(vertex|fragment|compute)[^;{}]*$/.test(e.slice(Math.max(0,i.index-80),i.index))||i[1]===t)&&n.set(i[1],e.slice(i.index,s+1)),r.lastIndex=s+1}let a=new Set,o=[t],s=new Set;for(;o.length;){let e=o.pop();if(!s.has(e)&&n.has(e)){s.add(e);for(let t of n.get(e).match(/[A-Za-z_]\w*/g)||[])a.add(t),n.has(t)&&!s.has(t)&&o.push(t)}}return a}function jr(e,t){let n=Object.keys(e),r=Object.keys(t);return n.length===r.length&&n.every(n=>e[n]===t[n])}var Mr=new Map;function Nr(e,t){let n=Mr.get(e);return n||(n=P.device.createShaderModule({label:t,code:e}),Mr.set(e,n),n.getCompilationInfo&&n.getCompilationInfo().then(n=>{let r=n.messages.filter(e=>e.type===`error`);if(!r.length)return;let i=e.split(`
`);for(let e of r){let n=Math.max(0,e.lineNum-4),r=Math.min(i.length,e.lineNum+2),a=i.slice(n,r).map((t,r)=>`${n+r+1}${n+r+1===e.lineNum?`>`:` `} ${t}`).join(`
`);console.error(`WGSL error in ${t} (${e.lineNum}:${e.linePos}): ${e.message}\n${a}`)}}),n)}var Pr=new ar({name:`common`,code:`
const PI: f32 = 3.141592653589793;
const TWO_PI: f32 = 6.283185307179586;
const INV_PI: f32 = 0.3183098861837907;
const EPS: f32 = 1e-5;

fn sat( x: f32 ) -> f32 { return clamp( x, 0.0, 1.0 ); }
fn sat3( x: vec3f ) -> vec3f { return clamp( x, vec3f( 0.0 ), vec3f( 1.0 ) ); }
fn pow2( x: f32 ) -> f32 { return x * x; }
fn pow4( x: f32 ) -> f32 { let y = x * x; return y * y; }
fn pow5( x: f32 ) -> f32 { let y = x * x; return y * y * x; }
fn luminance( c: vec3f ) -> f32 { return dot( c, vec3f( 0.2126, 0.7152, 0.0722 ) ); }
fn remap( x: f32, a: f32, b: f32, c: f32, d: f32 ) -> f32 { return c + ( x - a ) * ( d - c ) / ( b - a ); }
fn remapClamp( x: f32, a: f32, b: f32, c: f32, d: f32 ) -> f32 { return mix( c, d, sat( ( x - a ) / ( b - a ) ) ); }
fn rotate2( v: vec2f, a: f32 ) -> vec2f { let c = cos( a ); let s = sin( a ); return vec2f( c * v.x - s * v.y, s * v.x + c * v.y ); }

// ---- depth (reversed-Z: 1 at the near plane, 0 at far / infinity)

// positive view-space distance along the view axis from a depth-buffer value
fn viewDepth( d: f32 ) -> f32 {
	let v = frame.invProj * vec4f( 0.0, 0.0, d, 1.0 );
	return - v.z / v.w;
}

// uv (0..1, y down) + depth -> world / view position
fn ndcFromUv( uv: vec2f, d: f32 ) -> vec4f { return vec4f( uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, d, 1.0 ); }
fn worldFromDepth( uv: vec2f, d: f32 ) -> vec3f {
	let p = frame.invViewProj * ndcFromUv( uv, d );
	return p.xyz / p.w;
}
fn viewFromDepth( uv: vec2f, d: f32 ) -> vec3f {
	let p = frame.invProj * ndcFromUv( uv, d );
	return p.xyz / p.w;
}
// world direction of the camera ray through uv
fn viewRay( uv: vec2f ) -> vec3f {
	let p = frame.invViewProj * ndcFromUv( uv, 0.5 );
	return normalize( p.xyz / p.w - frame.cameraPos );
}
// world position -> uv (y down) and depth
fn projectToUv( P: vec3f ) -> vec3f {
	let c = frame.viewProjNoJitter * vec4f( P, 1.0 );
	let n = c.xyz / c.w;
	return vec3f( n.x * 0.5 + 0.5, 0.5 - n.y * 0.5, n.z );
}
fn isSky( d: f32 ) -> bool { return d <= 0.0; }

// ---- hashes

fn pcg( v: u32 ) -> u32 {
	let state = v * 747796405u + 2891336453u;
	let word = ( ( state >> ( ( state >> 28u ) + 4u ) ) ^ state ) * 277803737u;
	return ( word >> 22u ) ^ word;
}
fn pcg3( v0: vec3u ) -> vec3u {
	var v = v0 * 1664525u + 1013904223u;
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	v ^= v >> vec3u( 16u );
	v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
	return v;
}
fn u32ToUnit( h: u32 ) -> f32 { return f32( h >> 8u ) * ( 1.0 / 16777216.0 ) + ( 0.5 / 16777216.0 ); }
// float hash in [0, 1) of a float seed (TSL hash())
fn hash11( p: f32 ) -> f32 { return u32ToUnit( pcg( bitcast<u32>( p ) ^ 0x9e3779b9u ) ); }
fn hash21( p: vec2f ) -> f32 { return u32ToUnit( pcg( bitcast<u32>( p.x ) ^ pcg( bitcast<u32>( p.y ) ) ) ); }
fn hash31( p: vec3f ) -> f32 { return u32ToUnit( pcg3( bitcast<vec3u>( p ) ).x ); }
fn hash22( p: vec2f ) -> vec2f {
	let h = pcg3( vec3u( bitcast<vec2u>( p ), 0x51ed270bu ) );
	return vec2f( u32ToUnit( h.x ), u32ToUnit( h.y ) );
}
fn hash33( p: vec3f ) -> vec3f {
	let h = pcg3( bitcast<vec3u>( p ) );
	return vec3f( u32ToUnit( h.x ), u32ToUnit( h.y ), u32ToUnit( h.z ) );
}
fn hashU( a: u32, b: u32 ) -> f32 { return u32ToUnit( pcg( a ^ pcg( b ) ) ); }
fn ihash3( p: vec3i ) -> vec3u { return pcg3( bitcast<vec3u>( p ) ); }

// Jimenez interleaved gradient noise at a pixel (0..1)
fn interleavedGradientNoise( px: vec2f ) -> f32 { return fract( 52.9829189 * fract( dot( px, vec2f( 0.06711056, 0.00583715 ) ) ) ); }

// i-th of n points of a Vogel disc (unit radius), rotated by phi
fn vogelDiskSample( i: i32, n: i32, phi: f32 ) -> vec2f {
	let r = sqrt( ( f32( i ) + 0.5 ) / f32( n ) );
	let theta = f32( i ) * 2.399963229728653 + phi;
	return vec2f( cos( theta ), sin( theta ) ) * r;
}

// ---- gradient noise: MaterialX (three's MaterialXNoise.js) bit for bit — the same Jenkins
// lookup3 hash, gradients, quintic fade and gradient scales (0.6616 in 2D, 0.982 in 3D), so the
// procedural patterns land where they did in the three.js version.

fn _mxRotl( x: u32, k: u32 ) -> u32 { return ( x << k ) | ( x >> ( 32u - k ) ); }
fn _mxFinal( a0: u32, b0: u32, c0: u32 ) -> u32 {
	var a = a0; var b = b0; var c = c0;
	c ^= b; c -= _mxRotl( b, 14u );
	a ^= c; a -= _mxRotl( c, 11u );
	b ^= a; b -= _mxRotl( a, 25u );
	c ^= b; c -= _mxRotl( b, 16u );
	a ^= c; a -= _mxRotl( c, 4u );
	b ^= a; b -= _mxRotl( a, 14u );
	c ^= b; c -= _mxRotl( b, 24u );
	return c;
}
fn mxHash2( x: i32, y: i32 ) -> u32 { let s = 0xdeadbeefu + ( 2u << 2u ) + 13u; return _mxFinal( s + u32( x ), s + u32( y ), s ); }
fn mxHash3( x: i32, y: i32, z: i32 ) -> u32 { let s = 0xdeadbeefu + ( 3u << 2u ) + 13u; return _mxFinal( s + u32( x ), s + u32( y ), s + u32( z ) ); }
fn _mxGrad2( hash: u32, x: f32, y: f32 ) -> f32 {
	let h = hash & 7u;
	let u = select( y, x, h < 4u );
	let v = 2.0 * select( x, y, h < 4u );
	return select( u, - u, ( h & 1u ) != 0u ) + select( v, - v, ( h & 2u ) != 0u );
}
fn _gradDot3( h: u32, p: vec3f ) -> f32 {
	let hh = h & 15u;
	let u = select( p.y, p.x, hh < 8u );
	let v = select( select( p.z, p.x, hh == 12u || hh == 14u ), p.y, hh < 4u );
	return select( u, - u, ( hh & 1u ) != 0u ) + select( v, - v, ( hh & 2u ) != 0u );
}
fn _fade3( t: vec3f ) -> vec3f { return t * t * t * ( t * ( t * 6.0 - 15.0 ) + 10.0 ); }
fn _h3( i: vec3i ) -> u32 { return mxHash3( i.x, i.y, i.z ); }

fn perlin3( p: vec3f ) -> f32 {
	let fl = floor( p );
	let i = vec3i( fl );
	let f = p - fl;
	let u = _fade3( f );
	let n000 = _gradDot3( _h3( i ), f );
	let n100 = _gradDot3( _h3( i + vec3i( 1, 0, 0 ) ), f - vec3f( 1.0, 0.0, 0.0 ) );
	let n010 = _gradDot3( _h3( i + vec3i( 0, 1, 0 ) ), f - vec3f( 0.0, 1.0, 0.0 ) );
	let n110 = _gradDot3( _h3( i + vec3i( 1, 1, 0 ) ), f - vec3f( 1.0, 1.0, 0.0 ) );
	let n001 = _gradDot3( _h3( i + vec3i( 0, 0, 1 ) ), f - vec3f( 0.0, 0.0, 1.0 ) );
	let n101 = _gradDot3( _h3( i + vec3i( 1, 0, 1 ) ), f - vec3f( 1.0, 0.0, 1.0 ) );
	let n011 = _gradDot3( _h3( i + vec3i( 0, 1, 1 ) ), f - vec3f( 0.0, 1.0, 1.0 ) );
	let n111 = _gradDot3( _h3( i + vec3i( 1, 1, 1 ) ), f - vec3f( 1.0, 1.0, 1.0 ) );
	let x0 = mix( mix( n000, n100, u.x ), mix( n010, n110, u.x ), u.y );
	let x1 = mix( mix( n001, n101, u.x ), mix( n011, n111, u.x ), u.y );
	return mix( x0, x1, u.z ) * 0.982;
}
fn perlin2( p: vec2f ) -> f32 {
	let fl = floor( p );
	let X = i32( fl.x ); let Y = i32( fl.y );
	let fx = p.x - fl.x; let fy = p.y - fl.y;
	let u = _fade3( vec3f( fx, fy, 0.0 ) );
	let v0 = _mxGrad2( mxHash2( X, Y ), fx, fy );
	let v1 = _mxGrad2( mxHash2( X + 1, Y ), fx - 1.0, fy );
	let v2 = _mxGrad2( mxHash2( X, Y + 1 ), fx, fy - 1.0 );
	let v3 = _mxGrad2( mxHash2( X + 1, Y + 1 ), fx - 1.0, fy - 1.0 );
	let s1 = 1.0 - u.x;
	return ( ( 1.0 - u.y ) * ( v0 * s1 + v1 * u.x ) + u.y * ( v2 * s1 + v3 * u.x ) ) * 0.6616;
}
fn mx_noise_float3( p: vec3f ) -> f32 { return perlin3( p ); }
fn mx_noise_float2( p: vec2f ) -> f32 { return perlin2( p ); }
// MaterialX vec3 noise: one hash per corner, its three low bytes pick the gradients
fn _mxGrad3v( h: u32, p: vec3f ) -> vec3f { return vec3f( _gradDot3( h & 0xffu, p ), _gradDot3( ( h >> 8u ) & 0xffu, p ), _gradDot3( ( h >> 16u ) & 0xffu, p ) ); }
fn mx_noise_vec3( p: vec3f ) -> vec3f {
	let fl = floor( p );
	let i = vec3i( fl );
	let f = p - fl;
	let u = _fade3( f );
	let n000 = _mxGrad3v( _h3( i ), f );
	let n100 = _mxGrad3v( _h3( i + vec3i( 1, 0, 0 ) ), f - vec3f( 1.0, 0.0, 0.0 ) );
	let n010 = _mxGrad3v( _h3( i + vec3i( 0, 1, 0 ) ), f - vec3f( 0.0, 1.0, 0.0 ) );
	let n110 = _mxGrad3v( _h3( i + vec3i( 1, 1, 0 ) ), f - vec3f( 1.0, 1.0, 0.0 ) );
	let n001 = _mxGrad3v( _h3( i + vec3i( 0, 0, 1 ) ), f - vec3f( 0.0, 0.0, 1.0 ) );
	let n101 = _mxGrad3v( _h3( i + vec3i( 1, 0, 1 ) ), f - vec3f( 1.0, 0.0, 1.0 ) );
	let n011 = _mxGrad3v( _h3( i + vec3i( 0, 1, 1 ) ), f - vec3f( 0.0, 1.0, 1.0 ) );
	let n111 = _mxGrad3v( _h3( i + vec3i( 1, 1, 1 ) ), f - vec3f( 1.0, 1.0, 1.0 ) );
	let x0 = mix( mix( n000, n100, u.x ), mix( n010, n110, u.x ), u.y );
	let x1 = mix( mix( n001, n101, u.x ), mix( n011, n111, u.x ), u.y );
	return mix( x0, x1, u.z ) * 0.982;
}
fn mx_fractal_noise_float3( p: vec3f, octaves: i32, lacunarity: f32, diminish: f32 ) -> f32 {
	var r = 0.0; var amp = 1.0; var q = p;
	for ( var i = 0; i < octaves; i++ ) { r += amp * perlin3( q ); amp *= diminish; q *= lacunarity; }
	return r;
}
fn mx_cell_noise_float3( p: vec3f ) -> f32 { let i = vec3i( floor( p ) ); return f32( mxHash3( i.x, i.y, i.z ) ) / f32( 0xffffffffu ); }
fn mx_cell_noise_float2( p: vec2f ) -> f32 { let i = vec2i( floor( p ) ); return f32( mxHash2( i.x, i.y ) ) / f32( 0xffffffffu ); }
// distances to the nearest two feature points (F1, F2), jitter 0..1
fn mx_worley_noise_vec2_3( p: vec3f, jitter: f32 ) -> vec2f {
	let i = vec3i( floor( p ) );
	let f = fract( p );
	var d1 = 1e9; var d2 = 1e9;
	for ( var z = -1; z <= 1; z++ ) { for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let c = vec3i( x, y, z );
		let h = ihash3( i + c );
		let o = vec3f( f32( c.x ), f32( c.y ), f32( c.z ) ) + ( vec3f( u32ToUnit( h.x ), u32ToUnit( h.y ), u32ToUnit( h.z ) ) - 0.5 ) * jitter + 0.5 - f;
		let d = dot( o, o );
		if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) { d2 = d; }
	} } }
	return sqrt( vec2f( d1, d2 ) );
}
fn mx_worley_noise_vec2_2( p: vec2f, jitter: f32 ) -> vec2f {
	let i = vec2i( floor( p ) );
	let f = fract( p );
	var d1 = 1e9; var d2 = 1e9;
	for ( var y = -1; y <= 1; y++ ) { for ( var x = -1; x <= 1; x++ ) {
		let c = vec2i( x, y );
		let h = ihash3( vec3i( i + c, 0 ) );
		let o = vec2f( f32( c.x ), f32( c.y ) ) + ( vec2f( u32ToUnit( h.x ), u32ToUnit( h.y ) ) - 0.5 ) * jitter + 0.5 - f;
		let d = dot( o, o );
		if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) { d2 = d; }
	} }
	return sqrt( vec2f( d1, d2 ) );
}

// ---- normals

// orthonormal basis around n (Frisvad / Duff et al.)
fn basis( n: vec3f ) -> mat3x3f {
	let s = select( -1.0, 1.0, n.z >= 0.0 );
	let a = -1.0 / ( s + n.z );
	let b = n.x * n.y * a;
	let t = vec3f( 1.0 + s * n.x * n.x * a, s * b, -s * n.x );
	let bt = vec3f( b, s + n.y * n.y * a, -n.y );
	return mat3x3f( t, bt, n );
}

// Perturb a world-space normal by a height field sampled with screen-space derivatives
// (Mikkelsen, "Bump Mapping Unparametrized Surfaces"; TSL perturbNormal equivalent).
// dhdx / dhdy: dpdx / dpdy of the height (in metres) at this pixel.
fn perturbNormalByHeight( P: vec3f, N: vec3f, dhdx: f32, dhdy: f32, strength: f32 ) -> vec3f {
	let dPdx = dpdx( P );
	let dPdy = dpdy( P );
	let r1 = cross( dPdy, N );
	let r2 = cross( N, dPdx );
	let det = dot( dPdx, r1 );
	let grad = sign( det ) * ( dhdx * r1 + dhdy * r2 ) * strength;
	return normalize( abs( det ) * N - grad );
}

// tangent-space normal map sample (xy in -1..1) applied with a derivative-based TBN
fn perturbNormalByMap( P: vec3f, N: vec3f, uv: vec2f, mapN: vec3f ) -> vec3f {
	let dp1 = dpdx( P ); let dp2 = dpdy( P );
	let duv1 = dpdx( uv ); let duv2 = dpdy( uv );
	let dp2perp = cross( dp2, N ); let dp1perp = cross( N, dp1 );
	let T = dp2perp * duv1.x + dp1perp * duv2.x;
	let B = dp2perp * duv1.y + dp1perp * duv2.y;
	let invmax = inverseSqrt( max( max( dot( T, T ), dot( B, B ) ), 1e-20 ) );
	return normalize( mat3x3f( T * invmax, B * invmax, N ) * mapN );
}

// ---- color

fn srgbToLinear( c: vec3f ) -> vec3f {
	return select( pow( ( c + 0.055 ) / 1.055, vec3f( 2.4 ) ), c / 12.92, c <= vec3f( 0.04045 ) );
}
fn linearToSrgb( c: vec3f ) -> vec3f {
	return select( 1.055 * pow( c, vec3f( 1.0 / 2.4 ) ) - 0.055, c * 12.92, c <= vec3f( 0.0031308 ) );
}
`}),Fr={hooks:{},version:0,set(e,t){this.hooks[e]=t,this.version++},modules(){return Object.values(this.hooks).filter(Boolean)}},Ir={directModulation:`fn hookDirectModulation( P: vec3f, N: vec3f ) -> vec3f { return vec3f( 1.0 ); }`,ambientModulation:`fn hookAmbientModulation( P: vec3f, N: vec3f ) -> vec3f { return vec3f( 1.0 ); }`,shadowPosition:`fn hookShadowPosition( P: vec3f, N: vec3f, pixel: vec2f ) -> vec3f { return P; }`,bounce:`fn hookBounce( P: vec3f, N: vec3f ) -> vec3f { return vec3f( 0.0 ); }`,localLights:`fn hookLocalLights( s: Surface, P: vec3f, N: vec3f, V: vec3f, acc: ptr<function, LightAccum> ) {}`,envSpecular:`fn hookEnvSpecular( R: vec3f, roughness: f32 ) -> vec3f { let t = sat( R.y * 0.5 + 0.5 ); return mix( frame.horizonColor * 0.6, frame.skyIrradiance * PI, t ) * frame.envIntensity; }`,envDiffuse:`fn hookEnvDiffuse( N: vec3f ) -> vec3f { return mix( frame.horizonColor * 0.25, frame.skyIrradiance, N.y * 0.5 + 0.5 ) * frame.envIntensity; }`};function Lr(){let e=[];for(let t in Ir){let n=Fr.hooks[t];n?e.push(n):e.push(zr(t))}return e}var Rr={};function zr(e){return Rr[e]||(Rr[e]=new ar({name:`hook-`+e+`-default`,deps:[Wr],code:Ir[e]}))}var Br=new tr(`SunShadow`,{matrices:[`mat4x4f[4]`,[new j,new j,new j,new j]],cascades:[`vec4f[4]`,[new A,new A,new A,new A]],count:[`u32`,0],mapSize:[`f32`,2048],bias:[`f32`,2e-5],fade:[`f32`,1],pcssCascades:[`u32`,1],sunAngularDiameter:[`f32`,.00925],enabled:[`f32`,0],pad:[`f32`,0],blend:[`vec4f[4]`,[new A,new A,new A,new A]]}),Vr=null;function Hr(e){Vr=e}var Ur=new ar({name:`sunShadow`,deps:[Pr],uniforms:Br,uniformName:`shadowParams`,bindings:{sunShadowMap:{texture:()=>Vr,viewDimension:`2d-array`}},code:`
fn shadowCascadeOf( viewDist: f32 ) -> i32 {
	for ( var i = 0; i < i32( shadowParams.count ); i++ ) { if ( viewDist < shadowParams.cascades[ i ].x ) { return i; } }
	return -1;
}

fn _shadowTap( uv: vec2f, layer: i32, z: f32 ) -> f32 {
	return textureSampleCompareLevel( sunShadowMap, smpShadow, uv, layer, z );
}

// shadow map depth (0 near .. 1 far, standard Z) at uv
fn _shadowDepth( uv: vec2f, layer: i32 ) -> f32 {
	let dim = vec2f( textureDimensions( sunShadowMap ) );
	let px = vec2i( clamp( uv * dim, vec2f( 0.0 ), dim - 1.0 ) );
	return textureLoad( sunShadowMap, px, layer, 0 );
}

// Contact-hardening sun shadows (PCSS, the former SunShadowFilter) on the near cascades. The penumbra of a
// real sun shadow grows with the distance from the occluder to the receiver (the sun is a 0.53 deg disc):
// sharp where an object touches the ground, soft under a palm crown 10 m up. Per pixel:
//  1. blocker search: average depth of the occluders around the pixel (raw depth loads, no sampler)
//  2. penumbra width = occluder-receiver distance * sun diameter, converted to this cascade's texels
//  3. percentage-closer filtering over that width
// Both sample sets are Vogel disks rotated per pixel and per frame (interleaved gradient noise): the
// TAA resolves the noise into a smooth gradient. Farther cascades: three's PCFShadowFilter (5 Vogel taps
// of hardware comparisons over one texel, rotated per pixel).
const SHADOW_MAX_OCCLUDER_HEIGHT: f32 = 30.0; // m: search radius covers penumbrae of occluders up to this far above
const SHADOW_SEARCH_TAPS: i32 = 8;
const SHADOW_FILTER_TAPS: i32 = 12;

fn sunShadowCascade( P: vec3f, N: vec3f, c: i32, noise: f32, pcfNoise: f32 ) -> f32 {
	return _sunShadowCascade( P, N, c, noise, pcfNoise, true );
}

// pcss = false: the 5-tap PCF filter in every cascade (no blocker search)
fn _sunShadowCascade( P: vec3f, N: vec3f, c: i32, noise: f32, pcfNoise: f32, pcss: bool ) -> f32 {
	let info = shadowParams.cascades[ c ];
	let Pb = P + N * info.z;
	let sc = shadowParams.matrices[ c ] * vec4f( Pb, 1.0 );
	let uvz = vec3f( sc.x * 0.5 + 0.5, 0.5 - sc.y * 0.5, sc.z );
	if ( any( uvz.xy < vec2f( 0.0 ) ) || any( uvz.xy > vec2f( 1.0 ) ) || uvz.z > 1.0 ) { return 1.0; }
	let z = uvz.z - shadowParams.bias;
	let texel = 1.0 / shadowParams.mapSize;
	if ( pcss && u32( c ) < shadowParams.pcssCascades ) {
		// moved every frame (Jimenez 2014): a noise pattern fixed on screen would never average out
		let phi = noise * TWO_PI;
		let width = info.y * shadowParams.mapSize; // cascade width (m)
		let range = info.w; // depth range (m)
		let SD = shadowParams.sunAngularDiameter;
		// 1. blockers within the widest penumbra this cascade can show. The texel straight along the light
		// ray comes first: a thin occluder (a log, a rope, a rail) can fall between the disk taps, which
		// left lit dots inside its umbra.
		let searchUV = max( min( SHADOW_MAX_OCCLUDER_HEIGHT * SD / width, texel * 24.0 ), texel * 1.5 );
		let d0 = _shadowDepth( uvz.xy, c );
		var blockSum = select( 0.0, d0, d0 < z );
		var blockCount = select( 0.0, 1.0, d0 < z );
		for ( var i = 0; i < SHADOW_SEARCH_TAPS; i++ ) {
			let d = _shadowDepth( uvz.xy + vogelDiskSample( i, SHADOW_SEARCH_TAPS, phi ) * searchUV, c );
			// standard depth: an occluder is closer to the light = smaller depth
			if ( d < z ) { blockSum += d; blockCount += 1.0; }
		}
		if ( blockCount < 0.5 ) { return 1.0; }
		// 2. occluder-receiver distance (orthographic: depth is linear over the camera range)
		let dz = abs( blockSum / blockCount - z ) * range;
		let penumbraUV = clamp( dz * SD / width, texel * 1.2, texel * 32.0 );
		// 3. PCF over the penumbra
		var sum = 0.0;
		for ( var i = 0; i < SHADOW_FILTER_TAPS; i++ ) {
			let d = _shadowDepth( uvz.xy + vogelDiskSample( i, SHADOW_FILTER_TAPS, phi + 1.7 ) * penumbraUV, c );
			sum += select( 0.0, 1.0, z <= d );
		}
		return sum / f32( SHADOW_FILTER_TAPS );
	}
	// three's PCFShadowFilter: 5 samples on a Vogel disk of one texel, rotated per pixel
	let phiP = pcfNoise * TWO_PI;
	var sum = 0.0;
	for ( var i = 0; i < 5; i++ ) {
		sum += _shadowTap( uvz.xy + vogelDiskSample( i, 5, phiP ) * texel, c, z );
	}
	return sum / 5.0;
}

// visibility of the sun at P (1 = lit); pixel = fragment coordinate for the dither.
// Cascade seams blended over a band that grows with their distance (SoftCSMShadowNode: a quarter of it,
// 2.5 m at the 10 m seam, 15 m at 60 m, and the last cascade fades out over its final 100 m); each
// cascade's map is widened to cover its part of the overlap.
fn sunShadow( P: vec3f, N: vec3f, pixel: vec2f ) -> f32 {
	return _sunShadow( P, N, pixel, true );
}

// sunShadow with the plain 5-tap PCF filter everywhere (surfaces whose own detail hides penumbrae: water)
fn sunShadowPCF( P: vec3f, N: vec3f, pixel: vec2f ) -> f32 {
	return _sunShadow( P, N, pixel, false );
}

fn _sunShadow( P: vec3f, N: vec3f, pixel: vec2f, pcss: bool ) -> f32 {
	if ( shadowParams.enabled < 0.5 ) { return 1.0; }
	let dist = dot( P - frame.cameraPos, - vec3f( frame.view[ 0 ][ 2 ], frame.view[ 1 ][ 2 ], frame.view[ 2 ][ 2 ] ) );
	let noise = interleavedGradientNoise( pixel + f32( frame.frameIndex % 64u ) * 5.588238 );
	let pcfNoise = interleavedGradientNoise( pixel );
	if ( shadowParams.fade < 0.5 ) {
		let c = shadowCascadeOf( dist );
		if ( c < 0 ) { return 1.0; }
		return _sunShadowCascade( P, N, c, noise, pcfNoise, pcss );
	}
	var ret = 1.0;
	let last = i32( shadowParams.count ) - 1;
	for ( var i = 0; i <= last; i++ ) {
		let b = shadowParams.blend[ i ]; // x, y: cascade range, z / w: blend margin at its near / far seam
		let center = ( b.x + b.y ) * 0.5;
		let margin = max( select( b.w, b.z, dist < center ), 1e-5 );
		let csmX = b.x - margin * 0.5;
		let csmY = select( b.y + margin * 0.5, b.y, i == last );
		if ( dist >= csmX && dist <= csmY ) {
			var ratio = clamp( min( dist - csmX, csmY - dist ) / margin, 0.0, 1.0 );
			// no fade at the near edge of the first cascade
			if ( i == 0 && dist <= center ) { ratio = 1.0; }
			ret -= ( 1.0 - _sunShadowCascade( P, N, i, noise, pcfNoise, pcss ) ) * ratio;
		}
	}
	return max( ret, 0.0 );
}

// one depth comparison in cascade c (1 = lit; outside the map: lit). For volumetric marches (haze shafts,
// motes) where the jitter and the temporal resolve do the filtering.
fn sunShadowCascadeHard( P: vec3f, c: i32 ) -> f32 {
	let sc = shadowParams.matrices[ c ] * vec4f( P, 1.0 );
	let uv = vec2f( sc.x * 0.5 + 0.5, 0.5 - sc.y * 0.5 );
	if ( any( uv <= vec2f( 0.0 ) ) || any( uv >= vec2f( 1.0 ) ) || sc.z > 1.0 ) { return 1.0; }
	return select( 0.0, 1.0, sc.z - 2e-5 <= _shadowDepth( uv, c ) );
}
// same in the cascade covering P (by view distance), 1 beyond the last one or with shadows off
fn sunShadowHard( P: vec3f ) -> f32 {
	if ( shadowParams.enabled < 0.5 ) { return 1.0; }
	let dist = dot( P - frame.cameraPos, - vec3f( frame.view[ 0 ][ 2 ], frame.view[ 1 ][ 2 ], frame.view[ 2 ][ 2 ] ) );
	let c = shadowCascadeOf( dist );
	if ( c < 0 ) { return 1.0; }
	return sunShadowCascadeHard( P, c );
}
`}),Wr=new ar({name:`surface`,deps:[Pr],code:`
struct Surface {
	albedo: vec3f,
	alpha: f32,
	normal: vec3f,      // world space, shading normal
	roughness: f32,
	emissive: vec3f,
	metalness: f32,
	translucency: vec3f, // fraction of the direct light transmitted through thin foliage (x lightColor)
	ao: f32,
	sheenColor: vec3f,
	specularIntensity: f32,
	clearcoat: f32,
	clearcoatRoughness: f32,
	sheenRoughness: f32,
	ior: f32,
	clearcoatNormal: vec3f,
	envIntensity: f32,
};

fn defaultSurface( N: vec3f ) -> Surface {
	var s: Surface;
	s.albedo = vec3f( 1.0 ); s.alpha = 1.0; s.normal = N; s.roughness = 1.0; s.metalness = 0.0;
	s.emissive = vec3f( 0.0 ); s.translucency = vec3f( 0.0 ); s.ao = 1.0; s.sheenColor = vec3f( 0.0 );
	s.specularIntensity = 1.0; s.clearcoat = 0.0; s.clearcoatRoughness = 0.0; s.sheenRoughness = 1.0;
	s.ior = 1.5; s.clearcoatNormal = N; s.envIntensity = 1.0;
	return s;
}

// screen derivatives of the lit position, taken at the top of shadeSurface (every lane of the quad
// is live there; the sun hooks run in a branch, where derivatives are undefined)
var<private> lightDPdx: vec3f = vec3f( 0.0 );
var<private> lightDPdy: vec3f = vec3f( 0.0 );

struct LightAccum {
	directDiffuse: vec3f,
	directSpecular: vec3f,
	indirectDiffuse: vec3f,
	indirectSpecular: vec3f,
};

fn F_Schlick( f0: vec3f, f90: f32, dotVH: f32 ) -> vec3f {
	let fresnel = exp2( ( -5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + f90 * fresnel;
}
fn V_GGX_SmithCorrelated( alpha: f32, dotNL: f32, dotNV: f32 ) -> f32 {
	let a2 = alpha * alpha;
	let gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * dotNV * dotNV );
	let gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * dotNL * dotNL );
	return 0.5 / max( gv + gl, EPS );
}
fn D_GGX( alpha: f32, dotNH: f32 ) -> f32 {
	let a2 = alpha * alpha;
	let d = dotNH * dotNH * ( a2 - 1.0 ) + 1.0;
	return INV_PI * a2 / ( d * d );
}
fn BRDF_GGX( L: vec3f, V: vec3f, N: vec3f, f0: vec3f, f90: f32, roughness: f32 ) -> vec3f {
	let alpha = roughness * roughness;
	let H = normalize( L + V );
	let dotNL = sat( dot( N, L ) ); let dotNV = sat( dot( N, V ) );
	let dotNH = sat( dot( N, H ) ); let dotVH = sat( dot( V, H ) );
	return F_Schlick( f0, f90, dotVH ) * V_GGX_SmithCorrelated( alpha, dotNL, dotNV ) * D_GGX( alpha, dotNH );
}
// Charlie sheen (Estevez & Kulla)
fn D_Charlie( roughness: f32, dotNH: f32 ) -> f32 {
	let a = roughness * roughness;
	let invA = 1.0 / a;
	let cos2h = dotNH * dotNH;
	let sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invA ) * pow( sin2h, invA * 0.5 ) / ( 2.0 * PI );
}
fn V_Neubelt( dotNV: f32, dotNL: f32 ) -> f32 { return sat( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) ); }
fn BRDF_Sheen( L: vec3f, V: vec3f, N: vec3f, color: vec3f, roughness: f32 ) -> vec3f {
	let H = normalize( L + V );
	return color * D_Charlie( roughness, sat( dot( N, H ) ) ) * V_Neubelt( sat( dot( N, V ) ), sat( dot( N, L ) ) );
}
// analytical approximation of the split-sum DFG term (Karis)
fn DFGApprox( dotNV: f32, roughness: f32 ) -> vec2f {
	let c0 = vec4f( -1.0, -0.0275, -0.572, 0.022 );
	let c1 = vec4f( 1.0, 0.0425, 1.04, -0.04 );
	let r = roughness * c0 + c1;
	let a004 = min( r.x * r.x, exp2( -9.28 * dotNV ) ) * r.x + r.y;
	return vec2f( -1.04, 1.04 ) * a004 + r.zw;
}
// multi-scattering specular energy compensation (Fdez-Aguera), as three's computeMultiscattering
fn multiscatter( N: vec3f, V: vec3f, specColor: vec3f, specF90: f32, roughness: f32, single: ptr<function, vec3f>, multi: ptr<function, vec3f> ) {
	let fab = DFGApprox( sat( dot( N, V ) ), roughness );
	let Fr = specColor;
	let FssEss = Fr * fab.x + specF90 * fab.y;
	let Ess = fab.x + fab.y;
	let Ems = 1.0 - Ess;
	let Favg = Fr + ( 1.0 - Fr ) * 0.047619;
	let Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	*single += FssEss;
	*multi += Fms * Ems;
}
`}),Gr=new ar({name:`lighting`,deps:[Pr,Wr,Ur],code:`
// STUDIO_LIGHTING (a pass define, e.g. the fish portraits of the catch card): the world hooks are
// skipped (no shadows, caustics, cloud / hill shadow, bounce, local lights, underwater tint) and the
// environment is a neutral photo studio: a grey sweep lit from above plus one large softbox whose
// azimuth is frame.debug.x (radians, animatable). The key light is frame.sunDir / frame.sunColor of
// the view's own frame block.
fn studioEnvSpecular( R: vec3f, roughness: f32 ) -> vec3f {
	let sweep = mix( vec3f( 0.035, 0.04, 0.045 ), vec3f( 0.55, 0.57, 0.6 ), smoothstep( -0.35, 0.85, R.y ) );
	let az = atan2( R.x, R.z ) - frame.debug.x;
	let w = 0.35 + roughness * 1.6;
	let box = exp( - az * az / ( w * w ) ) * smoothstep( -0.05, 0.3, R.y ) * smoothstep( 0.98, 0.55, R.y );
	return ( sweep + box * vec3f( 2.4, 2.35, 2.25 ) / ( 1.0 + roughness * 3.0 ) ) * frame.envIntensity;
}
fn studioEnvDiffuse( N: vec3f ) -> vec3f {
	return mix( vec3f( 0.05, 0.055, 0.06 ), vec3f( 0.3, 0.31, 0.33 ), N.y * 0.5 + 0.5 ) * frame.envIntensity;
}

fn shadeSurface( s: Surface, P: vec3f, V: vec3f, pixel: vec2f ) -> vec3f {
	let N = s.normal;
	let rough = clamp( s.roughness, 0.03, 1.0 );
	let diffuseColor = s.albedo * ( 1.0 - s.metalness );
	let specF0 = mix( vec3f( 0.04 ) * s.specularIntensity, s.albedo, s.metalness );
	let specF90 = mix( s.specularIntensity, 1.0, s.metalness );
	var acc: LightAccum;
	acc.directDiffuse = vec3f( 0.0 ); acc.directSpecular = vec3f( 0.0 );
	acc.indirectDiffuse = vec3f( 0.0 ); acc.indirectSpecular = vec3f( 0.0 );

	lightDPdx = dpdx( P );
	lightDPdy = dpdy( P );

	// ---- sun / moon
	let L = frame.sunDir;
	let dotNL = sat( dot( N, L ) );
#if STUDIO_LIGHTING
	let lightColor = frame.sunColor;
#else
	// Faces turned away from the sun with no transmission get nothing from it: the modulation hooks
	// (clouds, hill shadow, caustics) and the shadow filters only run for the rest, and the filters
	// only where the hooks left light (their derivatives are taken ahead: lightDPdx / lightDPdy)
	var lightColor = vec3f( 0.0 );
	if ( dotNL > 0.0 || any( s.translucency > vec3f( 0.0 ) ) ) {
		lightColor = frame.sunColor * hookDirectModulation( P, N );
#if MATERIAL_SUN_MODULATION
		// per-material key-light multiplier (the former TerrainLightingModel: heightfield hill shadow)
		lightColor *= materialSunModulation( P, N );
#endif
		let geomN = N;
		var shadow = 0.0;
		if ( any( lightColor > vec3f( 0.0 ) ) ) {
#if REFRACTION_CLIP
			// the water's refraction source (seen blurred through the water): one hard shadow tap
			shadow = sunShadowHard( hookShadowPosition( P, geomN, pixel ) );
#else
			shadow = sunShadow( hookShadowPosition( P, geomN, pixel ), geomN, pixel );
#endif
		}
		lightColor *= shadow;
	}
#endif
	let irradiance = dotNL * lightColor;
	acc.directDiffuse += irradiance * diffuseColor * INV_PI;
	acc.directSpecular += irradiance * BRDF_GGX( L, V, N, specF0, specF90, rough );
#if SHEEN
	acc.directSpecular += irradiance * BRDF_Sheen( L, V, N, s.sheenColor, max( s.sheenRoughness, 0.07 ) );
#endif
	// thin-surface transmission (foliage): lit from behind as well
	acc.directDiffuse += s.translucency * lightColor;
#if CLEARCOAT
	let ccN = s.clearcoatNormal;
	let ccNL = sat( dot( ccN, L ) );
	let ccSpec = ccNL * lightColor * BRDF_GGX( L, V, ccN, vec3f( 0.04 ), 1.0, clamp( s.clearcoatRoughness, 0.03, 1.0 ) );
#endif

	// ---- local lights (lanterns, windows, boat lights, flashlight)
#if !STUDIO_LIGHTING
	hookLocalLights( s, P, N, V, &acc );
#endif

	// ---- indirect: environment + ground bounce
	// (three's PhysicalLightingModel: env irradiance goes through the multiscatter-compensated
	// diffuse; the ground bounce is plain Lambert)
	let R = reflect( -V, N );
	let Rr = normalize( mix( R, N, rough * rough ) );
#if STUDIO_LIGHTING
	let envIrr = studioEnvDiffuse( N ) * PI * s.envIntensity;
	let radiance = studioEnvSpecular( Rr, rough ) * s.envIntensity;
#else
	let envIrr = hookEnvDiffuse( N ) * PI * s.envIntensity;
	let radiance = hookEnvSpecular( Rr, rough ) * s.envIntensity;
#endif
	var single = vec3f( 0.0 ); var multi = vec3f( 0.0 );
	multiscatter( N, V, specF0, specF90, rough, &single, &multi );
	let totalScatter = single + multi;
	let diffuseMS = diffuseColor * ( 1.0 - max( max( totalScatter.r, totalScatter.g ), totalScatter.b ) );
	acc.indirectSpecular += radiance * single + multi * envIrr * INV_PI;
#if STUDIO_LIGHTING
	acc.indirectDiffuse += diffuseMS * envIrr * INV_PI;
#else
	acc.indirectDiffuse += diffuseMS * envIrr * INV_PI + hookBounce( P, N ) * diffuseColor;
#endif

	// ambient occlusion (specular occlusion after Lagarde)
	let dotNV = sat( dot( N, V ) );
	let specAO = sat( pow( dotNV + s.ao, exp2( -16.0 * rough - 1.0 ) ) - 1.0 + s.ao );
	acc.indirectDiffuse *= s.ao;
	acc.indirectSpecular *= specAO;
#if STUDIO_LIGHTING
	let amb = vec3f( 1.0 );
#else
	let amb = hookAmbientModulation( P, N );
#endif
	acc.indirectDiffuse *= amb;
	acc.indirectSpecular *= amb;

	var color = acc.directDiffuse + acc.directSpecular + acc.indirectDiffuse + acc.indirectSpecular;
#if SHEEN
	color += s.sheenColor * envIrr * INV_PI * 0.5 * s.ao * amb;
#endif
#if CLEARCOAT
	let ccNV = sat( dot( ccN, V ) );
	let Fcc = F_Schlick( vec3f( 0.04 ), 1.0, ccNV ) * s.clearcoat;
#if STUDIO_LIGHTING
	let ccRad = studioEnvSpecular( reflect( -V, ccN ), clamp( s.clearcoatRoughness, 0.03, 1.0 ) ) * amb * specAO;
#else
	let ccRad = hookEnvSpecular( reflect( -V, ccN ), clamp( s.clearcoatRoughness, 0.03, 1.0 ) ) * amb * specAO;
#endif
	color = color * ( 1.0 - Fcc ) + ( ccSpec * s.clearcoat + ccRad * Fcc );
#endif
	return color + s.emissive;
}
`}),Kr={view:`mat4x4f`,proj:`mat4x4f`,viewProj:`mat4x4f`,invView:`mat4x4f`,invProj:`mat4x4f`,invViewProj:`mat4x4f`,viewProjNoJitter:`mat4x4f`,prevViewProjNoJitter:`mat4x4f`,cameraPos:[`vec3f`,new k],near:[`f32`,.1],prevCameraPos:[`vec3f`,new k],far:[`f32`,6e4],resolution:[`vec2f`,new E(1,1)],invResolution:[`vec2f`,new E(1,1)],outputResolution:[`vec2f`,new E(1,1)],jitter:[`vec2f`,new E],prevJitter:[`vec2f`,new E],frameIndex:[`u32`,0],time:[`f32`,0],dt:[`f32`,1/60],seaLevel:[`f32`,0],sunDir:[`vec3f`,new k(.3,.6,-.7).normalize()],night:[`f32`,0],sunColor:[`vec3f`,new De(1,1,1)],exposure:[`f32`,1],skyIrradiance:[`vec3f`,new De(.3,.4,.6)],cameraUnderwater:[`f32`,0],horizonColor:[`vec3f`,new De(.6,.7,.8)],cameraWaterHeight:[`f32`,0],waterAbsorption:[`vec3f`,new k(.42,.075,.035)],windSpeed:[`f32`,7],waterScattering:[`vec3f`,new k(.012,.018,.024)],envIntensity:[`f32`,1],windDir:[`vec2f`,new E(.35,.94).normalize()],reversedDepth:[`f32`,1],pad0:[`f32`,0],debug:[`vec4f`,new A]},qr=[`view`,`proj`,`viewProj`,`invView`,`invProj`,`invViewProj`,`viewProjNoJitter`,`prevViewProjNoJitter`,`cameraPos`,`near`,`prevCameraPos`,`far`,`resolution`,`invResolution`,`jitter`,`prevJitter`,`reversedDepth`],Jr=new tr(`Frame`,Kr,{label:`frame`});Tr(Jr);function Yr(e){let t=new tr(`Frame`,Kr,{label:e});return t.onBeforePack=()=>{for(let e of Jr.order)qr.includes(e)||(t.fields[e].value=Jr.fields[e].value)},t}var Xr=Jr.fields,Zr={time:Xr.time,dt:Xr.dt,seaLevel:Xr.seaLevel,sunDir:Xr.sunDir,sunColor:Xr.sunColor,skyIrradiance:Xr.skyIrradiance,horizonColor:Xr.horizonColor,waterAbsorption:Xr.waterAbsorption,waterScattering:Xr.waterScattering,cameraUnderwater:Xr.cameraUnderwater,cameraWaterHeight:Xr.cameraWaterHeight,exposure:Xr.exposure,windDir:Xr.windDir,windSpeed:Xr.windSpeed,night:Xr.night,envIntensity:Xr.envIntensity},Qr=9.81,$r=new j;function ei(e,t,n,{jitterX:r=0,jitterY:i=0,prevViewProj:a=null,prevCameraPos:o=null,block:s=Jr}={}){let c=s.fields;e.updateMatrixWorld(),e.matrixWorldInverse&&e.matrixWorldInverse.copy(e.matrixWorld).invert();let l=e.matrixWorldInverse,u=e.projectionMatrix;c.view.value=l.clone(),c.proj.value=u.clone();let d=new j().multiplyMatrices(u,l);c.viewProjNoJitter.value=d.clone();let f=2*r/t,p=2*i/n;$r.makeTranslation(f,p,0);let m=new j().multiplyMatrices($r,d);c.viewProj.value=m,c.invView.value=e.matrixWorld.clone(),c.invProj.value=u.clone().invert(),c.invViewProj.value=m.clone().invert(),c.prevViewProjNoJitter.value=a?a.clone():d.clone(),c.cameraPos.value=new k().setFromMatrixPosition(e.matrixWorld),c.prevCameraPos.value=o?o.clone():c.cameraPos.value.clone(),c.near.value=e.near,c.far.value=e.far,c.resolution.value=new E(t,n),c.invResolution.value=new E(1/t,1/n),c.prevJitter.value=c.jitter.value?c.jitter.value.clone():new E,c.jitter.value=new E(f,p),c.reversedDepth.value=e.reversedDepth===!1?0:1}var ti=[];for(let e=0;e<8;e++)ti.push(new k);var ni=new k,ri=new k(0,1,0),ii=new j,ai=new k,oi=new A,si=class{constructor({size:e=2048,splits:t=[10,60,400],lightMargin:n=200,normalBias:r=[.015,.06,.3],bias:i=2e-5,pcssCascades:a=1}={}){this.size=e,this.splits=t,this.count=t.length,this.lightMargin=n,this.normalBias=r,this.periods=t.map((e,t)=>t===0?1:t===1?2:4),this.texture=new qn({label:`sunShadowMap`,width:e,height:e,depth:this.count,dimension:`2d-array`,format:`depth32float`,usage:[`sample`,`render`]}),Hr(this.texture),this.cascades=t.map((e,t)=>({camera:{matrixWorld:new j,matrixWorldInverse:new j,projectionMatrix:new j,near:0,far:1,reversedDepth:!1,updateMatrixWorld(){},isCamera:!0,isShadowCamera:!0},block:Yr(`shadowView`+t),viewProj:new j,radius:0,dirty:!0})),this.enabled=!0,this.layerMask=4294967295,this.frame=0,this.lastSun=new k(0,-2,0);let o=Br.fields;o.count.value=this.count,o.mapSize.value=e,o.bias.value=i,o.pcssCascades.value=a,o.enabled.value=1}_margin(e){let t=this.splits[this.count-1],n=e/t;return Math.max(.25*n*n,.25*n)*t}_fit(e,t,n){let r=this.cascades[e],i=e===0?0:this.splits[e-1],a=this.splits[e],o=this._margin(i),s=this._margin(a),c=Math.max(t.near,i-o*.5),l=e===this.count-1?a:a+s*.5;Br.fields.blend.value[e]=new A(i,a,o,s);let u=Math.tan(t.fov*Math.PI/360),d=u*t.aspect,f=0;for(let e of[c,l])for(let n of[-1,1])for(let r of[-1,1])ti[f++].set(n*d*e,r*u*e,-e).applyMatrix4(t.matrixWorld);let p=Math.min(l,(c+l)/2*(1+d*d+u*u));ni.set(0,0,-p).applyMatrix4(t.matrixWorld);let m=0;for(let e of ti)m=Math.max(m,e.distanceTo(ni));m=Math.ceil(m*16)/16,r.radius=m;let h=r.camera,g=n,_=Math.abs(g.y)>.99?ai.set(1,0,0):ri;h.matrixWorld.lookAt(g,new k(0,0,0),_),ii.copy(h.matrixWorld).invert();let v=2*m/this.size,y=oi.set(ni.x,ni.y,ni.z,1).applyMatrix4(ii);y.x=Math.round(y.x/v)*v,y.y=Math.round(y.y/v)*v;let b=m+this.lightMargin,x=new k(y.x,y.y,y.z+b).applyMatrix4(h.matrixWorld);h.matrixWorld.setPosition(x),h.matrixWorldInverse.copy(h.matrixWorld).invert();let S=.1,C=b+m;h.near=S,h.far=C,ci(h.projectionMatrix,-m,m,m,-m,S,C),r.viewProj.multiplyMatrices(h.projectionMatrix,h.matrixWorldInverse);let ee=Br.fields;ee.matrices.value[e]=r.viewProj.clone(),ee.cascades.value[e]=new A(l,v,this.normalBias[e]??.05,C-S)}update(e,t){if(this.frame++,Br.fields.enabled.value=this.enabled&&t.y>-.05?1:0,!this.enabled)return[];e.updateMatrixWorld();let n=this.lastSun.angleTo(t)>1e-4;this.lastSun.copy(t);let r=[];for(let i=0;i<this.count;i++)(n||this.cascades[i].dirty||(this.frame+i)%this.periods[i]===0)&&(this._fit(i,e,t),this.cascades[i].dirty=!1,r.push(i));return r}render(e,t,n){for(let r of n){let n=this.cascades[r];ei(n.camera,this.size,this.size,{block:n.block}),t.render(e,{label:`shadow cascade `+r,kind:`depth`,camera:n.camera,frameBlock:n.block,depthView:this.texture.view({dimension:`2d`,baseArrayLayer:r,arrayLayerCount:1}),depthFormat:`depth32float`,clearDepth:1,depthCompare:`less-equal`,layerMask:this.layerMask,depthBias:2,depthBiasSlopeScale:1.5})}}};function ci(e,t,n,r,i,a,o){let s=1/(n-t),c=1/(r-i),l=1/(o-a);return e.set(2*s,0,0,-(n+t)*s,0,2*c,0,-(r+i)*c,0,0,-l,-a*l,0,0,0,1),e}var li={position:`vec3f`,normal:`vec3f`,uv:`vec2f`,color:`vec4f`},ui={normal:`vec3f( 0.0, 1.0, 0.0 )`,uv:`vec2f( 0.0 )`,color:`vec4f( 1.0 )`},di=/^(u32|i32|vec[234][ui])$/;function fi(e){return e===`f32`?`0.0`:e===`u32`?`0u`:e===`i32`?`0i`:`${e}()`}function pi(e,t,n){let r=n.kind,i=new Set(t.map(e=>e.name)),a=e.allDefines();a.PASS_MAIN=+(r===`main`),a.PASS_DEPTH=+(r===`depth`),a.PASS_COLOR=+(r===`color`),a.PASS_LATE=+!!n.late,a.LIT=+!!e.lit,a.INSTANCED=+!!i.has(`instanceMatrix0`),a.INSTANCE_COLOR=+!!i.has(`instanceColor`),Object.assign(a,n.defines||{}),a.CLIP_DISTANCES=a.REFRACTION_CLIP&&P.features.has(`clip-distances`)?1:0;let o=`struct VertexIn {
`;for(let e of t)o+=`\t@location( ${e.location} ) ${e.name}: ${e.wgsl},\n`;o+=`	@builtin( instance_index ) instance: u32,
	@builtin( vertex_index ) vertex: u32,
};
`;let s=`struct VertexData {
	position: vec3f,
	normal: vec3f,
	uv: vec2f,
	color: vec4f,
	model: mat4x4f,
	prevModel: mat4x4f,
	instance: u32,
	vertex: u32,
	worldOffset: vec3f,
	prevWorldOffset: vec3f,
	useWorld: bool,
	worldPos: vec3f,
	worldNormal: vec3f,
	prevWorldPos: vec3f,
`;for(let t in e.attributes)s+=`\t${t}: ${e.attributes[t]},\n`;s+=`};
`;let c=r===`main`,l=0,u=`struct VSOut {
	@builtin( position ) clip: vec4f,
`;u+=`\t@location( ${l++} ) worldPos: vec3f,\n`,u+=`\t@location( ${l++} ) normal: vec3f,\n`,u+=`\t@location( ${l++} ) uv: vec2f,\n`,u+=`\t@location( ${l++} ) color: vec4f,\n`,c&&(u+=`\t@location( ${l++} ) curClip: vec4f,\n`,u+=`\t@location( ${l++} ) prevClip: vec4f,\n`);for(let t in e.varyings){let n=e.varyings[t];u+=`\t@location( ${l++} )${di.test(n)?` @interpolate( flat )`:``} ${t}: ${n},\n`}if(u+=`};
`,a.CLIP_DISTANCES){let e=[...u.matchAll(/\s(\w+): [^,]+,\n/g)].map(e=>e[1]);u+=u.replace(`struct VSOut {`,`struct VSOutClip {`).replace(/};\n$/,`	@builtin( clip_distances ) clipDistances: array<f32, 1>,
};
`),u+=`fn vsClip( o: VSOut, d: f32 ) -> VSOutClip {\n\tvar c: VSOutClip;\n${e.map(e=>`\tc.${e} = o.${e};\n`).join(``)}\tc.clipDistances[ 0 ] = d;\n\treturn c;\n}\n`}let d=``;for(let e in li)if(i.has(e)){let n=t.find(t=>t.name===e);e===`color`&&n.wgsl===`vec3f`?d+=`	v.color = vec4f( i.color, 1.0 );
`:d+=`\tv.${e} = i.${e};\n`}else e!==`position`&&(d+=`\tv.${e} = ${ui[e]};\n`);for(let t in e.attributes)d+=i.has(t)?`\tv.${t} = i.${t};\n`:`\tv.${t} = ${fi(e.attributes[t])};\n`;let f=`
struct Draw {
	model: mat4x4f,
	prevModel: mat4x4f,
	params: vec4f,  // x: object id, y: user, z: user, w: user
	params2: vec4f,
};
@group( 2 ) @binding( 0 ) var<uniform> draw: Draw;

${o}
${s}
${u}

struct FragInput {
	vs: VSOut,
	P: vec3f,
	N: vec3f,
	V: vec3f,
	uv: vec2f,
	color: vec4f,
	front: bool,
	pixel: vec2f,
};

struct FragResult {
	color: vec4f,
	velocity: vec4f,
	mask: vec4f,
};

fn cofactor3( m: mat4x4f ) -> mat3x3f {
	let a = m[ 0 ].xyz; let b = m[ 1 ].xyz; let c = m[ 2 ].xyz;
	return mat3x3f( cross( b, c ), cross( c, a ), cross( a, b ) );
}

fn materialVertex( v: ptr<function, VertexData>, o: ptr<function, VSOut> ) {
${e.vertex}
}

fn materialSurface( in: FragInput, s: ptr<function, Surface> ) {
${e.surface}
}

fn materialOutput( in: FragInput, s: Surface, r: ptr<function, FragResult> ) {
${e.output}
}

#if CLIP_DISTANCES
@vertex fn vs( i: VertexIn ) -> VSOutClip {
#else
@vertex fn vs( i: VertexIn ) -> VSOut {
#endif
	var v: VertexData;
${d}#if !HAS_POSITION
	v.position = vec3f( 0.0 );
#endif
	v.instance = i.instance;
	v.vertex = i.vertex;
#if INSTANCED
	let im = mat4x4f( i.instanceMatrix0, i.instanceMatrix1, i.instanceMatrix2, i.instanceMatrix3 );
	v.model = draw.model * im;
	v.prevModel = draw.prevModel * im;
#else
	v.model = draw.model;
	v.prevModel = draw.prevModel;
#endif
#if INSTANCE_COLOR
	v.color = vec4f( v.color.rgb * i.instanceColor, v.color.a );
#endif
	v.worldOffset = vec3f( 0.0 );
	v.prevWorldOffset = vec3f( 1e30 );
	v.useWorld = false;
	v.prevWorldPos = vec3f( 1e30 );
	var o: VSOut;
	materialVertex( &v, &o );
	var wp: vec3f;
	var wn: vec3f;
	var pwp: vec3f;
	if ( v.useWorld ) {
		wp = v.worldPos;
		wn = v.worldNormal;
		pwp = select( v.prevWorldPos, wp, v.prevWorldPos.x > 1e29 );
	} else {
		let lp = vec4f( v.position, 1.0 );
		wp = ( v.model * lp ).xyz + v.worldOffset;
		wn = cofactor3( v.model ) * v.normal;
		pwp = ( v.prevModel * lp ).xyz + select( v.prevWorldOffset, v.worldOffset, v.prevWorldOffset.x > 1e29 );
	}
	o.worldPos = wp;
	o.normal = wn;
	o.uv = v.uv;
	o.color = v.color;
	o.clip = frame.viewProj * vec4f( wp, 1.0 );
#if PASS_MAIN
	o.curClip = frame.viewProjNoJitter * vec4f( wp, 1.0 );
	o.prevClip = frame.prevViewProjNoJitter * vec4f( pwp, 1.0 );
#endif
#if CLIP_DISTANCES
	return vsClip( o, frame.seaLevel + REFRACTION_CLIP_MARGIN - wp.y );
#else
	return o;
#endif
}

#if PASS_MAIN && !PASS_LATE && LIT && !IS_WATER && !ALPHA_TEST && !STUDIO_LIGHTING
// Deep under the water, seen from above it: the water drawn over this pixel shows the refraction
// pass (ocean/RefractionPass.js) at its refracted end point, never this pixel's own colour. The end
// point is predicted as the water shader traces it (flat surface, the seabed at P's depth, a margin
// for the wave slopes); where it would leave the screen the water takes the refraction pass' edge.
const SUBMERGED_DEPTH: f32 = 2.5; // m below sea level: below the deepest wave troughs
fn submergedHidden( P: vec3f ) -> bool {
	let sea = frame.seaLevel;
	if ( P.y > sea - SUBMERGED_DEPTH || frame.cameraPos.y < sea + 1.0 ) { return false; }
	let V = normalize( P - frame.cameraPos );
	let pos = frame.cameraPos + V * ( ( frame.cameraPos.y - sea ) / max( - V.y, 1e-4 ) );
	let Tr = refract( V, vec3f( 0.0, 1.0, 0.0 ), 1.0 / 1.333 );
	let Tv = normalize( vec3f( Tr.x, min( Tr.y, -0.08 ), Tr.z ) );
	let L = ( sea - P.y ) / max( - Tv.y, 0.04 );
	let c = frame.viewProj * vec4f( pos + Tv * min( L, 80.0 ), 1.0 );
	let uv = c.xy / max( c.w, 1e-4 ) * vec2f( 0.5, -0.5 ) + 0.5;
	return all( uv > vec2f( 0.1 ) ) && all( uv < vec2f( 0.9 ) ) && c.w > 0.0;
}
#endif

fn fragInput( vs: VSOut, front: bool ) -> FragInput {
	var in: FragInput;
	in.vs = vs;
	in.P = vs.worldPos;
	var N = normalize( vs.normal );
#if DOUBLE_SIDED
	N = select( -N, N, front );
#endif
#if BACK_SIDE
	N = -N;
#endif
	in.N = N;
	in.V = normalize( frame.cameraPos - vs.worldPos );
	in.uv = vs.uv;
	in.color = vs.color;
	in.front = front;
	in.pixel = vs.clip.xy;
	return in;
}

fn surfaceOf( in: FragInput ) -> Surface {
	var s = defaultSurface( in.N );
	s.albedo = mat.color * in.color.rgb;
	s.alpha = mat.opacity * in.color.a;
	s.roughness = mat.roughness;
	s.metalness = mat.metalness;
	s.emissive = mat.emissive;
	materialSurface( in, &s );
	return s;
}

#if PASS_DEPTH
#if NEEDS_DEPTH_FRAGMENT
@fragment fn fs( vs: VSOut, @builtin( front_facing ) front: bool ) {
	let in = fragInput( vs, front );
#if HAS_SHADOW_HOOK
	if ( ! materialShadow( in ) ) { discard; }
#else
	let s = surfaceOf( in );
	if ( s.alpha < mat.alphaTest ) { discard; }
#endif
}
#endif
#else

#if PASS_MAIN
struct FragOut {
	@location( 0 ) color: vec4f,
	@location( 1 ) velocity: vec4f,
	@location( 2 ) mask: vec4f,
};
#else
struct FragOut {
	@location( 0 ) color: vec4f,
};
#endif

@fragment fn fs( vs: VSOut, @builtin( front_facing ) front: bool ) -> FragOut {
	let in = fragInput( vs, front );
#if REFRACTION_CLIP
#if !CLIP_DISTANCES
	// the water's refraction source only holds what is under the water (pass.defines)
	if ( in.P.y > frame.seaLevel + REFRACTION_CLIP_MARGIN ) { discard; }
#endif
#endif
#if PASS_MAIN && !PASS_LATE && LIT && !IS_WATER && !ALPHA_TEST && !STUDIO_LIGHTING
	// hidden under the water (see submergedHidden): an ambient colour, keeping depth and motion
	if ( submergedHidden( in.P ) ) {
		var so: FragOut;
		so.color = vec4f( mat.color * in.color.rgb * hookEnvDiffuse( in.N ) * hookAmbientModulation( in.P, in.N ), 1.0 );
		let cur0 = vs.curClip.xy / vs.curClip.w;
		let prev0 = vs.prevClip.xy / vs.prevClip.w;
		so.velocity = vec4f( ( cur0 - prev0 ) * vec2f( 0.5, -0.5 ), 0.0, 1.0 );
		so.mask = vec4f( 0.0 );
		return so;
	}
#endif
	var s = surfaceOf( in );
#if ALPHA_TEST
	if ( s.alpha < mat.alphaTest ) { discard; }
#endif
	s.normal = normalize( s.normal );
	s.clearcoatNormal = normalize( s.clearcoatNormal );
	var r: FragResult;
#if LIT
	r.color = vec4f( shadeSurface( s, in.P, in.V, in.pixel ), s.alpha );
#else
	r.color = vec4f( s.albedo + s.emissive, s.alpha );
#endif
#if PASS_MAIN
	let cur = vs.curClip.xy / vs.curClip.w;
	let prev = vs.prevClip.xy / vs.prevClip.w;
	r.velocity = vec4f( ( cur - prev ) * vec2f( 0.5, -0.5 ), 0.0, 1.0 );
#else
	r.velocity = vec4f( 0.0 );
#endif
	r.mask = vec4f( 0.0 );
	materialOutput( in, s, &r );
	var out: FragOut;
	out.color = r.color;
#if PASS_MAIN
#if PASS_LATE
	// premultiplied: opaque outputs overwrite, blended ones weight their motion by coverage
#if VELOCITY_OPAQUE
	// the fragment owns the motion of its pixel even when its colour is blended (AirMotes specks)
	let a = VELOCITY_WEIGHT;
#else
	let a = select( 1.0, r.color.a, TRANSPARENT_F ) * VELOCITY_WEIGHT;
#endif
	out.velocity = vec4f( r.velocity.xy * a, 0.0, a );
#else
	out.velocity = r.velocity;
#endif
	out.mask = r.mask;
#endif
	return out;
}
#endif
`,p=e.shadow?`fn materialShadow( in: FragInput ) -> bool {\n${e.shadow}\n}\n`:``;a.HAS_SHADOW_HOOK=+!!e.shadow,a.NEEDS_DEPTH_FRAGMENT=r===`depth`&&(e.alphaTest>0||e.shadow)?1:0,a.HAS_POSITION=+!!i.has(`position`);let m=f.replace(`fn fragInput(`,p+`fn fragInput(`).replace(/\bTRANSPARENT_F\b/g,e.transparent?`true`:`false`).replace(/\bVELOCITY_WEIGHT\b/g,mi(e.velocityWeight)).replace(/\bREFRACTION_CLIP_MARGIN\b/g,mi((n.defines&&n.defines.REFRACTION_CLIP_MARGIN)??0)),h=[Pr,Wr,...e.modules];return(r!==`depth`||sr(e.modules).includes(Gr))&&(h=[Pr,Wr,...Lr(),Gr,...e.modules]),e.lightingHooks===!1&&!sr(e.modules).includes(Gr)&&(h=[Pr,Wr,Ur,...e.modules]),{code:m,modules:h,defines:a,bindings:{mat:{uniform:e.uniformBlock},...e.bindings},hasFragment:r!==`depth`||a.NEEDS_DEPTH_FRAGMENT===1}}function mi(e){let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`}var hi=0,gi={color:[`vec3f`,null],opacity:[`f32`,1],emissive:[`vec3f`,null],roughness:[`f32`,1],metalness:[`f32`,0],alphaTest:[`f32`,0]},_i=class{constructor(e={}){this.id=hi++,this.isMaterial=!0,this.name=e.name||`material`+this.id,this.version=0,this.modules=e.modules||[],this.varyings=e.varyings||{},this.attributes=e.attributes||{},this.vertex=e.vertex||``,this.surface=e.surface||``,this.output=e.output||``,this.shadow=e.shadow||``,this.defines={...e.defines||{}},this.lit=e.lit!==!1,this.side=e.side||`front`,this.transparent=!!e.transparent,this.blending=e.blending||(this.transparent?`normal`:`none`),this.depthWrite=e.depthWrite??!this.transparent,this.depthTest=e.depthTest??!0,this.depthCompare=e.depthCompare||null,this.depthBias=e.depthBias||0,this.depthBiasSlopeScale=e.depthBiasSlopeScale||0,this.colorWrite=e.colorWrite??!0,this.topology=e.topology||`triangle-list`,this.visible=e.visible??!0,this.vertexColors=!!e.vertexColors,this.velocityWeight=e.velocityWeight??1,this.underwaterLighting=e.underwaterLighting||`full`,this.appliesHillShadow=!!e.appliesHillShadow,this.localLightsCheap=!!e.localLightsCheap,this.receiveShadows=e.receiveShadows??!0,this.userData=e.userData||{};let t={...gi};for(let n in e.uniforms||{})t[n]=e.uniforms[n];this.uniformBlock=new tr(`MaterialParams`+this.id,t,{label:this.name}),this.uniforms=this.uniformBlock.fields;let n=this.uniforms;n.color.value=yi(e.color,new De(1,1,1)),n.emissive.value=yi(e.emissive,new De(0,0,0)),e.roughness!==void 0&&(n.roughness.value=e.roughness),e.metalness!==void 0&&(n.metalness.value=e.metalness),e.opacity!==void 0&&(n.opacity.value=e.opacity),e.alphaTest!==void 0&&(n.alphaTest.value=e.alphaTest),this.bindings={};for(let t in e.textures||{}){let n=e.textures[t];this.bindings[t]=n&&n.isTexture||typeof n==`function`?{texture:n}:n}for(let t in e.storage||{}){let n=e.storage[t];this.bindings[t]=n&&n.isStorageBuffer?{storage:n,access:`read`}:n}Object.assign(this.bindings,e.bindings||{}),this._listeners=[]}get color(){return this.uniforms.color.value}set color(e){this.uniforms.color.value=yi(e,this.uniforms.color.value)}get emissive(){return this.uniforms.emissive.value}set emissive(e){this.uniforms.emissive.value=yi(e,this.uniforms.emissive.value)}get roughness(){return this.uniforms.roughness.value}set roughness(e){this.uniforms.roughness.value=e}get metalness(){return this.uniforms.metalness.value}set metalness(e){this.uniforms.metalness.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms.opacity.value=e}get alphaTest(){return this.uniforms.alphaTest.value}set alphaTest(e){e>0!=this.uniforms.alphaTest.value>0&&(this.needsUpdate=!0),this.uniforms.alphaTest.value=e}set(e,t){this.uniformBlock.set(e,t)}set needsUpdate(e){e&&this.version++}setDefine(e,t){this.defines[e]!==t&&(this.defines[e]=t,this.version++)}pipelineKey(){return`${this.id}.${this.version}.${this.side}.${this.transparent}.${typeof this.blending==`string`?this.blending:JSON.stringify(this.blending)}.${this.depthWrite}.${this.depthTest}.${this.depthCompare}.${this.colorWrite}.${this.topology}.${this.alphaTest>0}.${this.underwaterLighting}.${this.appliesHillShadow}.${this.localLightsCheap}.${this.receiveShadows}.${this.depthBias}.${this.depthBiasSlopeScale}.${this.vertexColors}`}allDefines(){return{...this.defines,UNDERWATER_LIGHTING:{none:0,lite:1,full:2}[this.underwaterLighting]??2,HILL_SHADOW_SELF:+!!this.appliesHillShadow,LOCAL_LIGHTS_CHEAP:+!!this.localLightsCheap,ALPHA_TEST:+(this.alphaTest>0),DOUBLE_SIDED:+(this.side===`double`),BACK_SIDE:+(this.side===`back`),TRANSPARENT:+!!this.transparent,RECEIVE_SHADOWS:+!!this.receiveShadows}}addEventListener(e,t){e===`dispose`&&this._listeners.push(t)}dispose(){for(let e of this._listeners)e({target:this})}clone(){let e=Object.create(Object.getPrototypeOf(this));return Object.assign(e,this),e.id=hi++,e.version=0,e.defines={...this.defines},e.bindings={...this.bindings},e.uniformBlock=new tr(`MaterialParams`+e.id,Object.fromEntries(this.uniformBlock.order.map(e=>[e,[this.uniformBlock.layout[e].typeStr,vi(this.uniforms[e].value)]])),{label:e.name}),e.uniforms=e.uniformBlock.fields,e._listeners=[],e}};function vi(e){return e&&typeof e==`object`&&e.clone?e.clone():Array.isArray(e)?e.map(vi):e}function yi(e,t){return e==null?t:e.isColor?t.copy?t.copy(e):e.clone():typeof e==`number`||typeof e==`string`?t.set(e):Array.isArray(e)?t.setRGB(e[0],e[1],e[2]):e.isVector3?t.setRGB(e.x,e.y,e.z):t}function bi(e){if(!e||e===`none`)return;if(typeof e==`object`)return e;let t=(e,t,n=`add`)=>({srcFactor:e,dstFactor:t,operation:n});switch(e){case`normal`:return{color:t(`src-alpha`,`one-minus-src-alpha`),alpha:t(`one`,`one-minus-src-alpha`)};case`premultiplied`:return{color:t(`one`,`one-minus-src-alpha`),alpha:t(`one`,`one-minus-src-alpha`)};case`additive`:return{color:t(`src-alpha`,`one`),alpha:t(`zero`,`one`)};case`add`:return{color:t(`one`,`one`),alpha:t(`one`,`one`)};case`multiply`:return{color:t(`dst`,`zero`),alpha:t(`zero`,`one`)};case`min`:return{color:t(`one`,`one`,`min`),alpha:t(`one`,`one`,`min`)};case`max`:return{color:t(`one`,`one`,`max`),alpha:t(`one`,`one`,`max`)}}throw Error(`unknown blending `+e)}var xi=new Fe,Si=new He,Ci=new j,wi=new k,Ti=new k,Ei=new WeakMap,Di=0,Oi=256,ki=class{constructor(){this.pipelines=new Map,this.geometries=new WeakMap,this.capacity=8192,this.drawBuffer=null,this.drawData=null,this.drawCount=0,this.frame=-1,this.stats={draws:0,triangles:0,pipelines:0},this.drawLayout=null,this.drawBindGroup=null,this.syncPipelines=!0}_ensureDrawBuffer(){this.drawBuffer&&this.drawData.byteLength>=this.capacity*Oi||(this.drawBuffer&&this.drawBuffer.destroy(),this.drawBuffer=P.device.createBuffer({label:`draws`,size:this.capacity*Oi,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST}),this.drawData=new Float32Array(this.capacity*Oi/4),this.drawLayout=xr([{binding:0,visibility:GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT,buffer:{type:`uniform`,hasDynamicOffset:!0,minBindingSize:160}}],`draw`),this.drawBindGroup=P.device.createBindGroup({label:`draws`,layout:this.drawLayout,entries:[{binding:0,resource:{buffer:this.drawBuffer,size:160}}]}))}_beginFrame(){this.frame!==P.frame&&(this.frame=P.frame,this._ensureDrawBuffer(),this.drawCount>this.capacity*.75&&(this.capacity*=2,this._ensureDrawBuffer()),this.drawCount=0,P.onSubmit(()=>{this.drawCount&&P.queue.writeBuffer(this.drawBuffer,0,this.drawData.buffer,0,this.drawCount*Oi)}),this.stats.draws=0,this.stats.triangles=0)}_slot(e){let t=e.__draw;if(t||=e.__draw={frame:-1,slot:0,cur:new Float32Array(16),prev:new Float32Array(16),has:!1},t.frame===P.frame)return t.slot;if(this.drawCount>=this.capacity)throw Error(`MeshRenderer: draw buffer full`);t.frame=P.frame,t.slot=this.drawCount++;let n=e.matrixWorld.elements;t.has&&!e.resetVelocity?t.prev.set(t.cur):t.prev.set(n),t.cur.set(n),t.has=!0,e.resetVelocity=!1;let r=t.slot*Oi/4,i=this.drawData;i.set(t.cur,r),i.set(e.staticVelocity?t.cur:t.prev,r+16);let a=e.drawParams;if(i[r+32]=e.id??0,i[r+33]=a?a[0]:0,i[r+34]=a?a[1]:0,i[r+35]=a?a[2]:0,a&&a.length>3)for(let e=0;e<4;e++)i[r+36+e]=a[3+e]??0;return t.slot}_geometryGPU(e){let t=this.geometries.get(e);return t||(t={buffers:new Map,index:null,indexVersion:-1},this.geometries.set(e,t),e.addEventListener&&e.addEventListener(`dispose`,()=>{for(let e of t.buffers.values())e.buffer.destroy();t.index&&t.index.buffer.destroy(),this.geometries.delete(e)})),t}_attributeBuffer(e,t){let n=this._geometryGPU(e),r=t.isInterleavedBufferAttribute?t.data:t;if(r.gpuBuffer)return r.gpuBuffer.getGPU?r.gpuBuffer.getGPU():r.gpuBuffer;let i=n.buffers.get(r),a=r.version??0;if(i&&i.version===a&&i.array===r.array)return i.buffer;let o=Ni(t);if((!i||i.size<o.byteLength)&&(i&&i.buffer.destroy(),i={buffer:P.device.createBuffer({label:t.name||`attribute`,size:Math.max(16,Ai(o.byteLength)),usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST}),size:o.byteLength,version:-1},n.buffers.set(r,i)),i.version!==a){let e=r.updateRanges&&r.updateRanges.length&&i.version>=0?r.updateRanges:null;if(e&&o.array===r.array){let t=r.array.BYTES_PER_ELEMENT;for(let n of e)P.queue.writeBuffer(i.buffer,n.start*t,r.array.buffer,r.array.byteOffset+n.start*t,Ai(n.count*t));r.clearUpdateRanges?r.clearUpdateRanges():r.updateRanges.length=0}else ji(i.buffer,o);i.version=a}return i.array=r.array,i.buffer}_indexBuffer(e){let t=e.index;if(!t)return null;let n=this._geometryGPU(e);if(n.indexRef&&n.indexSrc===t.array&&n.indexVersion===(t.version??0))return n.indexRef;let r=t.array instanceof Uint16Array||t.array instanceof Uint32Array?t.array:new Uint32Array(t.array);return(!n.index||n.index.size<r.byteLength)&&(n.index&&n.index.buffer.destroy(),n.index={buffer:P.device.createBuffer({label:`index`,size:Math.max(16,Ai(r.byteLength)),usage:GPUBufferUsage.INDEX|GPUBufferUsage.COPY_DST}),size:r.byteLength},n.indexVersion=-1),n.indexVersion!==(t.version??0)&&(ji(n.index.buffer,r),n.indexVersion=t.version??0),n.indexSrc=t.array,n.indexRef={buffer:n.index.buffer,format:r instanceof Uint16Array?`uint16`:`uint32`},n.indexRef}_cachedLayout(e,t,n){let r=Ei.get(t);r||Ei.set(t,r=new Map);let i=e.isInstancedMesh?e.instanceColor?2:1:0,a=i?n.id+`:`+i:n.id,o=r.get(a);if(o&&o.version===n.version&&o.attrsVersion===t.attributesVersion&&(!i||o.instanceMatrix===e.instanceMatrix)){let e=o.refs,n=o.names,r=t.attributes,i=!0;for(let t=0;t<n.length;t++)if(r[n[t]]!==e[t]){i=!1;break}if(i)return o.vl}let s=this._layout(e,t,n),c=s.layout.filter(e=>!e.name.startsWith(`instance`)).map(e=>e.name);return o={version:n.version,attrsVersion:t.attributesVersion,instanceMatrix:e.instanceMatrix,names:c,refs:c.map(e=>t.attributes[e]),vl:s},s.pipelines=new Map,r.set(a,o),s}_layout(e,t,n){let r=[],i=[`position`,`normal`,`uv`,`color`,...Object.keys(n.attributes)];for(let e of i){let i=t.attributes[e];i&&(e!==`color`||n.vertexColors||n.attributes.color)&&r.push({name:e,attr:i})}if(e.isInstancedMesh){for(let t=0;t<4;t++)r.push({name:`instanceMatrix`+t,attr:e.instanceMatrix,column:t});e.instanceColor&&r.push({name:`instanceColor`,attr:e.instanceColor})}let a=[],o=[],s=new Map,c=0;for(let e of r){let t=e.attr,r=t.isInterleavedBufferAttribute?t.data:t,i=!!(t.isInstancedBufferAttribute||r.isInstancedInterleavedBuffer||t.meshPerAttribute||r.meshPerAttribute)||e.name.startsWith(`instance`),l=Fi(t),u=s.get(r);if(u===void 0){u=a.length,s.set(r,u);let e=t.isInterleavedBufferAttribute?t.data.stride*l.bytesPerComponent:t.itemSize*l.bytesPerComponent;a.push({src:r,attr:t,layout:{arrayStride:l.converted?l.itemSize*4:e,stepMode:i?`instance`:`vertex`,attributes:[]}})}let d=t.isInterleavedBufferAttribute?t.offset*l.bytesPerComponent:0,f=l.format,p=l.wgsl;e.column!==void 0&&(d=e.column*16,f=`float32x4`,p=`vec4f`),a[u].layout.attributes.push({shaderLocation:c,offset:d,format:f}),(e.name===`position`||e.name===`normal`)&&(p=`vec3f`),e.name===`uv`&&(p=`vec2f`),e.name===`color`&&(p=t.itemSize===4?`vec4f`:`vec3f`),e.name===`instanceColor`&&(p=`vec3f`),n.attributes[e.name]&&(p=n.attributes[e.name]),o.push({name:e.name,wgsl:p,location:c,instanced:i}),c++}return{key:o.map(e=>`${e.name}:${e.wgsl}`).join(`,`)+`|`+a.map(e=>`${e.layout.arrayStride}/${e.layout.stepMode}/${e.layout.attributes.map(e=>e.format+`@`+e.offset).join(`;`)}`).join(`,`),layout:o,buffers:a}}_pipeline(e,t,n){e.__pkFrame!==P.frame&&(e.__pk=e.pipelineKey()+`|`+Fr.version,e.__pkFrame=P.frame);let r=n.passKey,i=t.pipelines&&t.pipelines.get(r);if(i&&i.materialKey===e.__pk)return i.p;let a=`${e.__pk}|${t.key}|${r}`,o=this.pipelines.get(a);return o||=this._createPipeline(e,t,n,a),t.pipelines&&t.pipelines.set(r,{materialKey:e.__pk,p:o}),o}_createPipeline(e,t,n,r){let i=pi(e,t.layout,n),a=kr({modules:i.modules,bindings:i.bindings,code:i.code,defines:i.defines,stage:`render`,label:e.name}),o=Nr(a.code,e.name);this._ensureDrawBuffer();let s=P.device.createPipelineLayout({bindGroupLayouts:[a.group0.layout,a.bindings.layout,this.drawLayout]}),c=bi(e.blending),l=[];n.kind===`main`?l=[{format:n.colorFormats[0],blend:e.transparent||n.late?c:void 0,writeMask:e.colorWrite?GPUColorWrite.ALL:0},{format:n.colorFormats[1],blend:n.late?bi(`premultiplied`):void 0,writeMask:e.colorWrite?GPUColorWrite.ALL:0},{format:n.colorFormats[2],blend:bi(`normal`),writeMask:e.colorWrite?GPUColorWrite.ALL:0}]:n.kind===`color`&&(l=n.colorFormats.map(t=>({format:t,blend:c,writeMask:e.colorWrite?GPUColorWrite.ALL:0})));let u=e.side,d=n.cullOverride||(u===`double`?`none`:u===`back`?`front`:`back`),f=e.depthTest?e.depthCompare||n.depthCompare:`always`,p={label:e.name+` `+n.kind,layout:s,vertex:{module:o,entryPoint:`vs`,buffers:t.buffers.map(e=>e.layout)},primitive:{topology:e.topology,cullMode:d,frontFace:`ccw`}};i.hasFragment&&(p.fragment={module:o,entryPoint:`fs`,targets:l}),n.depthFormat&&(p.depthStencil={format:n.depthFormat,depthWriteEnabled:e.depthWrite,depthCompare:f,depthBias:n.kind===`depth`?n.depthBias||0:e.depthBias,depthBiasSlopeScale:n.kind===`depth`?n.depthBiasSlopeScale||0:e.depthBiasSlopeScale});let m={handle:P.renderPipeline(p),bindings:a.bindings,label:p.label};return this.pipelines.set(r,m),this.stats.pipelines=this.pipelines.size,m}collect(e,{camera:t,layerMask:n=4294967295,filter:r=null,kind:i=`main`,cull:a=!0}){let o=[],s=[];t&&(t.updateMatrixWorld(),Ci.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse.copy(t.matrixWorld).invert()),Si.setFromProjectionMatrix(Ci,t.reversedDepth!==!1),Ti.setFromMatrixPosition(t.matrixWorld));let c=this.precompiling,l=e=>{if(e.visible||c){e.isMesh&&e.material&&e.geometry&&(e.layers.mask&n)!==0&&(!r||r(e))&&(i!==`depth`||e.castShadow)&&(c||!a||!t||e.frustumCulled===!1||this._inFrustum(e))&&(e.onBeforeRender&&e.onBeforeRender(null,null,t,e.geometry,e.material,null),(e.visible||c)&&this._addItems(e,o,s));for(let t of e.children)l(t)}};return e.updateMatrixWorld(),l(e),o.sort((e,t)=>e.renderOrder-t.renderOrder||e.pipeKey-t.pipeKey||e.z-t.z),s.sort((e,t)=>e.renderOrder-t.renderOrder||t.z-e.z),{opaque:o,transparent:s}}_inFrustum(e){let t=null;return e.isInstancedMesh?(!e.boundingSphere&&e.computeBoundingSphere&&e.computeBoundingSphere(),t=e.boundingSphere):(e.geometry.boundingSphere||e.geometry.computeBoundingSphere(),t=e.geometry.boundingSphere),!t||t.radius<0||!Number.isFinite(t.radius)||(xi.copy(t).applyMatrix4(e.matrixWorld),Si.intersectsSphere(xi))}_addItems(e,t,n){let r=e.geometry,i=Array.isArray(e.material)?e.material:null,a=wi.setFromMatrixPosition(e.matrixWorld).distanceToSquared(Ti),o=(i,o,s)=>{if(!i||!i.visible&&!this.precompiling)return;let c={object:e,geometry:r,material:i,start:o,count:s,z:a,renderOrder:e.renderOrder||0,pipeKey:i.id};(i.transparent?n:t).push(c)},s=r.drawRange||{start:0,count:1/0};if(i&&r.groups&&r.groups.length)for(let e of r.groups){let t=Math.max(e.start,s.start),n=Math.min(e.start+e.count,s.start+s.count);n>t&&o(i[e.materialIndex],t,n-t)}else o(i?i[0]:e.material,s.start,s.count)}render(e,t){this._beginFrame(),t={kind:`main`,late:!1,colorFormats:[],depthFormat:null,depthCompare:`greater-equal`,frameBlock:Jr,layerMask:4294967295,...t},t.passKey=`${t.kind}.${+!!t.late}.${t.colorFormats.join(`,`)}.${t.depthFormat}.${t.depthCompare}.${t.cullOverride||``}.${t.defines?JSON.stringify(t.defines):``}`;let n=t.items||this.collect(e,t),r=P.getEncoder(),i=(t.colorViews||[]).map((e,n)=>{let r=t.clearColors?t.clearColors[n]:null;return{view:e,loadOp:r?`clear`:`load`,storeOp:`store`,clearValue:r||[0,0,0,0]}}),a={label:t.label||t.kind,colorAttachments:i};t.depthView&&(a.depthStencilAttachment={view:t.depthView,depthLoadOp:t.clearDepth===null||t.clearDepth===void 0?`load`:`clear`,depthStoreOp:`store`,depthClearValue:t.clearDepth??0}),t.timestampWrites&&(a.timestampWrites=t.timestampWrites);let o=r.beginRenderPass(a);t.viewport&&o.setViewport(...t.viewport),o.setBindGroup(0,Or(t.frameBlock,`render`).getBindGroup()),this.drawItems(o,n.opaque,t),t.betweenLists&&t.betweenLists(o),this.drawItems(o,n.transparent,t),t.after&&t.after(o),o.end()}drawItems(e,t,n){let r=null,i=null,a=++Di;for(let o of t){let{object:t,geometry:s,material:c}=o;if(!s.attributes.position&&!s.vertexCount&&!s.indirect)continue;let l,u;if(this.precompiling){try{l=this._cachedLayout(t,s,c),u=this._pipeline(c,l,n)}catch{continue}continue}l=this._cachedLayout(t,s,c),u=this._pipeline(c,l,n);let d=u.handle.pipeline||(this.syncPipelines?P.ready(u.handle):null);if(!d)continue;u!==r&&(e.setPipeline(d),r=u);let f=u.bindings.getBindGroup(a);f!==i&&(e.setBindGroup(1,f),i=f),e.setBindGroup(2,this.drawBindGroup,[this._slot(t)*Oi]);for(let t=0;t<l.buffers.length;t++)e.setVertexBuffer(t,this._attributeBuffer(s,l.buffers[t].attr));let p=t.isInstancedMesh?t.count:s.instanceCount??1;if(p===0)continue;let m=this._indexBuffer(s);if(s.indirect){let t=s.indirect.buffer.getGPU?s.indirect.buffer.getGPU():s.indirect.buffer,n=s.indirect.offsets||[s.indirect.offset||0];m&&e.setIndexBuffer(m.buffer,m.format);for(let r of n)m?e.drawIndexedIndirect(t,r):e.drawIndirect(t,r),this.stats.draws++;continue}if(m){let t=Math.min(o.count,s.index.count-o.start);if(t<=0)continue;e.setIndexBuffer(m.buffer,m.format),e.drawIndexed(t,p===1/0?1:p,o.start,0,0),this.stats.triangles+=t/3*p}else{let t=s.attributes.position?s.attributes.position.count:s.vertexCount,n=Math.min(o.count,t-o.start);if(n<=0)continue;e.draw(n,p,o.start,0),this.stats.triangles+=n/3*p}this.stats.draws++}}};function Ai(e){return Math.ceil(e/4)*4}function ji(e,t){if(t.byteLength%4==0){P.queue.writeBuffer(e,0,t.buffer,t.byteOffset,t.byteLength);return}let n=new Uint8Array(Ai(t.byteLength));n.set(new Uint8Array(t.buffer,t.byteOffset,t.byteLength)),P.queue.writeBuffer(e,0,n)}var Mi=new WeakMap;function Ni(e){let t=e.isInterleavedBufferAttribute?e.data:e;if(!Fi(e).converted)return t.array;let n=Mi.get(t);if(n&&n.version===t.version)return n.array;let r=e.count,i=e.itemSize,a=new Float32Array(r*i),o=e.normalized?Pi(t.array):1;for(let e=0;e<r*i;e++)a[e]=t.array[e]/o;return Mi.set(t,{version:t.version,array:a}),a}function Pi(e){return e instanceof Uint8Array?255:e instanceof Int8Array?127:e instanceof Uint16Array?65535:e instanceof Int16Array?32767:1}function Fi(e){let t=(e.isInterleavedBufferAttribute?e.data:e).array,n=e.itemSize,r=e.normalized,i=e=>n===1?e:`vec${n}${e===`f32`?`f`:e===`u32`?`u`:`i`}`;if(t instanceof Float32Array)return{format:n===1?`float32`:`float32x${n}`,wgsl:i(`f32`),bytesPerComponent:4,itemSize:n};if(t instanceof Uint32Array)return{format:n===1?`uint32`:`uint32x${n}`,wgsl:i(`u32`),bytesPerComponent:4,itemSize:n};if(t instanceof Int32Array)return{format:n===1?`sint32`:`sint32x${n}`,wgsl:i(`i32`),bytesPerComponent:4,itemSize:n};let a={Uint8Array:[`uint8`,`unorm8`,1],Int8Array:[`sint8`,`snorm8`,1],Uint16Array:[`uint16`,`unorm16`,2],Int16Array:[`sint16`,`snorm16`,2]}[t.constructor.name];return a&&(n===2||n===4)&&!e.isInterleavedBufferAttribute?{format:(r?a[1]:a[0])+`x`+n,wgsl:i(r?`f32`:t instanceof Uint8Array||t instanceof Uint16Array?`u32`:`i32`),bytesPerComponent:a[2],itemSize:n}:{format:n===1?`float32`:`float32x${n}`,wgsl:i(`f32`),bytesPerComponent:4,itemSize:n,converted:!0}}var Ii=class{constructor(e){this.container=e,this.renderScale=1,this.clock=new pt,this.frame=0,this.onResize=[]}async init(){let e=document.createElement(`canvas`);e.tabIndex=0,this.container.appendChild(e),this.canvas=e,this.domElement=e,await P.init({canvas:e}),this.meshRenderer=new ki,this.meshRenderer.syncPipelines=!1,this.camera=new vn(62,window.innerWidth/window.innerHeight,.06,6e4),this.scene=new Rt,window.addEventListener(`resize`,()=>this.resize()),this.resize()}setRenderScale(e){this.renderScale=e,this.resize()}get width(){return this.canvas.width}get height(){return this.canvas.height}resize(){let e=window.innerWidth,t=window.innerHeight,n=this.renderScale;this.canvas.width=Math.max(1,Math.floor(e*n)),this.canvas.height=Math.max(1,Math.floor(t*n)),this.canvas.style.width=e+`px`,this.canvas.style.height=t+`px`,this.camera.aspect=e/t,this.camera.updateProjectionMatrix(),Jr.fields.outputResolution.value.set(this.canvas.width,this.canvas.height);for(let n of this.onResize)n(e,t)}currentTexture(){return P.context.getCurrentTexture()}start(e){let t=n=>{this.clock.update(n);let r=this.clock.getDelta();r>.1&&(r=.1),this.frame++,e(r,this.clock.getElapsed()),this._raf=requestAnimationFrame(t)};this._raf=requestAnimationFrame(t)}stop(){cancelAnimationFrame(this._raf)}},Li=class{constructor({label:e=`kernel`,modules:t=[],bindings:n={},code:r,workgroupSize:i=[64,1,1],defines:a={},entryPoint:o=`main`}){this.label=e,this.workgroupSize=i;let[s,c=1,l=1]=i,u=kr({modules:t,bindings:n,code:r.replace(/\bWG_X\b/g,s).replace(/\bWG_Y\b/g,c).replace(/\bWG_Z\b/g,l),defines:a,stage:`compute`,label:e});this.source=u.code,this.bindings=u.bindings,this.group0=u.group0;let d=Nr(u.code,e);this.handle=P.computePipeline({label:e,layout:P.device.createPipelineLayout({bindGroupLayouts:[u.group0.layout,u.bindings.layout]}),compute:{module:d,entryPoint:o}}),this.timestampWrites=null}get pipeline(){return P.ready(this.handle)}dispatch(e,{pass:t=null,indirect:n=null}={}){let[r,i=1,a=1]=Array.isArray(e)?e:[e];if(!n&&(r===0||i===0||a===0))return;let o=e=>{e.setPipeline(P.ready(this.handle)),e.setBindGroup(0,this.group0.getBindGroup()),e.setBindGroup(1,this.bindings.getBindGroup()),n?e.dispatchWorkgroupsIndirect(n.buffer.getGPU?n.buffer.getGPU():n.buffer,n.offset||0):e.dispatchWorkgroups(r,i,a)};t?o(t):P.computePass(this.label,o,this.timestampWrites||void 0)}groups(e,t=1,n=1){let[r,i=1,a=1]=this.workgroupSize;return[Math.ceil(e/r),Math.ceil(t/i),Math.ceil(n/a)]}},Ri=`modulepreload`,zi=function(e,t){return new URL(e,t).href},Bi={},Vi=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e=document.getElementsByTagName(`link`),i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);function o(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}function s(e){return import.meta.resolve?import.meta.resolve(e):new URL(e,import.meta.url).href}r=o(t.map(t=>{if(t=zi(t,n),t=s(t),t in Bi)return;Bi[t]=!0;let r=t.endsWith(`.css`);for(let n=e.length-1;n>=0;n--){let i=e[n];if(i.href===t&&(!r||i.rel===`stylesheet`))return}let i=document.createElement(`link`);if(i.rel=r?`stylesheet`:Ri,r||(i.as=`script`),i.crossOrigin=``,i.href=t,a&&i.setAttribute(`nonce`,a),document.head.appendChild(i),r)return new Promise((e,n)=>{i.addEventListener(`load`,e),i.addEventListener(`error`,()=>n(Error(`Unable to preload CSS for ${t}`)))})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},Hi=class{constructor({byteLength:e,ring:t=3,label:n=`readback`}){this.byteLength=Math.ceil(e/4)*4,this.label=n,this.ring=[];for(let e=0;e<t;e++)this.ring.push({buffer:null,busy:!1,frame:0});this.latest=null,this.frame=-1,this.onData=null}_slot(){for(let e of this.ring)if(!e.busy)return e.buffer||=P.device.createBuffer({label:this.label,size:this.byteLength,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST}),e;return null}request(e,t=0){let n=this._slot();if(!n)return!1;n.busy=!0,n.frame=P.frame;let r=e.getGPU?e.getGPU():e;return P.getEncoder().copyBufferToBuffer(r,t,n.buffer,0,this.byteLength),P.onSubmit(null,()=>{n.buffer.mapAsync(GPUMapMode.READ).then(()=>{let e=n.buffer.getMappedRange().slice(0);n.buffer.unmap(),n.busy=!1,n.frame>=this.frame&&(this.latest=e,this.frame=n.frame,this.onData&&this.onData(e,n.frame))}).catch(()=>{n.busy=!1})}),!0}};async function Ui(e,{mip:t=0,layer:n=0,bytesPerTexel:r=null}={}){let{formatInfo:i}=await Vi(async()=>{let{formatInfo:e}=await Promise.resolve().then(()=>Hn);return{formatInfo:e}},void 0,import.meta.url),a=r||i(e.format).bytes,o=Math.max(1,e.width>>t),s=Math.max(1,e.height>>t),c=o*a,l=Math.ceil(c/256)*256,u=P.device.createBuffer({size:l*s,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});P.getEncoder().copyTextureToBuffer({texture:e.getGPU(),mipLevel:t,origin:{x:0,y:0,z:n}},{buffer:u,bytesPerRow:l,rowsPerImage:s},{width:o,height:s,depthOrArrayLayers:1}),P.submit(),await u.mapAsync(GPUMapMode.READ);let d=new Uint8Array(u.getMappedRange()),f=new Uint8Array(c*s);for(let e=0;e<s;e++)f.set(d.subarray(e*l,e*l+c),e*c);return u.unmap(),u.destroy(),{data:f.buffer,width:o,height:s}}var Wi=new Map,Gi=null;function Ki(e){let t=Wi.get(e);return t||(Gi||=P.device.createShaderModule({label:`mipmap`,code:`
		struct VSOut { @builtin( position ) pos: vec4f, @location( 0 ) uv: vec2f };
		@vertex fn vs( @builtin( vertex_index ) i: u32 ) -> VSOut {
			let p = vec2f( f32( ( i << 1u ) & 2u ), f32( i & 2u ) );
			var o: VSOut;
			o.pos = vec4f( p * 2.0 - 1.0, 0.0, 1.0 );
			o.uv = vec2f( p.x, 1.0 - p.y );
			return o;
		}
		@group( 0 ) @binding( 0 ) var src: texture_2d<f32>;
		@group( 0 ) @binding( 1 ) var smp: sampler;
		@fragment fn fs( in: VSOut ) -> @location( 0 ) vec4f {
			return textureSampleLevel( src, smp, in.uv, 0.0 );
		}
	`}),t=P.device.createRenderPipeline({label:`mipmap `+e,layout:`auto`,vertex:{module:Gi,entryPoint:`vs`},fragment:{module:Gi,entryPoint:`fs`,targets:[{format:e}]},primitive:{topology:`triangle-list`}}),Wi.set(e,t),t)}var qi=new WeakMap;function Ji(e,t,n){let r=qi.get(e);if(r&&r.gpu===t)return r;let i=e.mipLevelCount,a=e.dimension===`3d`?1:e.depth,o=[],s=n.getBindGroupLayout(0);for(let n=0;n<a;n++)for(let r=1;r<i;r++){let i=t.createView({dimension:`2d`,baseMipLevel:r-1,mipLevelCount:1,baseArrayLayer:n,arrayLayerCount:1}),a=t.createView({dimension:`2d`,baseMipLevel:r,mipLevelCount:1,baseArrayLayer:n,arrayLayerCount:1}),c=P.device.createBindGroup({label:`mipmap `+e.label,layout:s,entries:[{binding:0,resource:i},{binding:1,resource:P.samplers.linearClamp}]});o.push({bg:c,desc:{label:`mipmap`,colorAttachments:[{view:a,loadOp:`clear`,storeOp:`store`,clearValue:[0,0,0,0]}]}})}return r={gpu:t,pipeline:n,steps:o},qi.set(e,r),r}function Yi(e,t=P.getEncoder()){if(e.mipLevelCount<2)return;let n=e.getGPU(),r=Ki(e.format),{steps:i}=Ji(e,n,r);for(let e=0;e<i.length;e++){let n=t.beginRenderPass(i[e].desc);n.setPipeline(r),n.setBindGroup(0,i[e].bg),n.draw(3),n.end()}}var Xi=`
struct FSIn { @builtin( position ) pos: vec4f, @location( 0 ) uv: vec2f };
@vertex fn vs( @builtin( vertex_index ) i: u32 ) -> FSIn {
	let p = vec2f( f32( ( i << 1u ) & 2u ), f32( i & 2u ) );
	var o: FSIn;
	o.pos = vec4f( p * 2.0 - 1.0, FS_DEPTH, 1.0 );
	o.uv = vec2f( p.x, 1.0 - p.y );
	return o;
}
`,Zi=class{constructor({label:e=`fullscreen`,modules:t=[],bindings:n={},code:r,colorFormats:i=[`rgba16float`],blend:a=`none`,defines:o={},depthFormat:s=null,depthCompare:c=`always`,depthWrite:l=!1,depth:u=0,writeMasks:d=null,blends:f=null}){this.label=e,this.colorFormats=i;let p=r.includes(`@fragment`)?r:`${r}\n@fragment fn fs( in: FSIn ) -> @location( 0 ) vec4f { return fragment( in ); }\n`,m=kr({modules:[Pr,...t],bindings:n,code:Xi.replace(`FS_DEPTH`,u.toFixed(6))+p,defines:o,stage:`render`,label:e});this.source=m.code,this.bindings=m.bindings;let h=Nr(m.code,e),g={label:e,layout:P.device.createPipelineLayout({bindGroupLayouts:[m.group0.layout,m.bindings.layout]}),vertex:{module:h,entryPoint:`vs`},fragment:{module:h,entryPoint:`fs`,targets:i.map((e,t)=>({format:e,blend:bi(f?f[t]:t===0?a:`none`),writeMask:d?d[t]:GPUColorWrite.ALL}))},primitive:{topology:`triangle-list`}};s&&(g.depthStencil={format:s,depthCompare:c,depthWriteEnabled:l}),this.handle=P.renderPipeline(g),this.timestampWrites=null}get pipeline(){return P.ready(this.handle)}draw(e,t=Jr){e.setPipeline(P.ready(this.handle)),e.setBindGroup(0,Or(t,`render`).getBindGroup()),e.setBindGroup(1,this.bindings.getBindGroup()),e.draw(3)}render({colorViews:e,clear:t=null,viewport:n=null,frameBlock:r=Jr,depthView:i=null,encoder:a=P.getEncoder()}={}){let o=e.map(e=>e.isTexture?e.view({dimension:`2d`,mipLevelCount:1}):e),s={label:this.label,colorAttachments:o.map(e=>({view:e,loadOp:t?`clear`:`load`,storeOp:`store`,clearValue:t||[0,0,0,0]}))};i&&(s.depthStencilAttachment={view:i,depthLoadOp:`load`,depthStoreOp:`store`}),this.timestampWrites&&(s.timestampWrites=this.timestampWrites);let c=a.beginRenderPass(s);n&&c.setViewport(...n),this.draw(c,r),c.end()}},Qi=new k,$i=new Fe,ea=new He,ta=new j,na=new j,ra={OPAQUE:0,WATER:1,TRANSPARENT:2,REFLECT_ONLY:3},ia=[`rgba16float`,`rgba16float`,`rgba8unorm`],aa=`depth32float`,oa=class{constructor(e,t,n){this.meshRenderer=e,this.scene=t,this.camera=n,this.scale=1,this.width=1,this.height=1,this.sceneRT=new Jn(1,1,{colors:[{format:`rgba16float`,name:`color`},{format:`rgba16float`,name:`velocity`},{format:`rgba8unorm`,name:`waterMask`}],depth:aa,label:`scene`}),this.velocityTexture=this.sceneRT.textures[1],this.waterMaskTexture=this.sceneRT.textures[2],this.opaqueCopy=new Jn(1,1,{colors:[`rgba16float`],depth:aa,label:`opaqueCopy`}),this.opaqueDepthHalf=new Jn(1,1,{colors:[`r16float`],label:`opaqueDepthHalf`}),this._depthHalfPass=null,this.hullMaskRT=new Jn(1,1,{colors:[`r16float`],depth:aa,label:`hullMask`}),this.hullMaskScene=new Rt,this.hullMaskMaterial=new _i({name:`hullMask`,lit:!1,side:`double`,surface:`s.albedo = vec3f( length( in.P - frame.cameraPos ), 0.0, 0.0 ); s.emissive = vec3f( 0.0 );`}),this.hullMasks=[],this.hullMaskActive={value:0},this.background=null,this.clearColor=[0,0,0,1],this.onBeforeWater=null}setSize(e,t){this.width=e,this.height=t,this.sceneRT.setSize(e,t),this.opaqueCopy.setSize(e,t),this.opaqueDepthHalf.setSize(e,t),this.hullMaskRT.setSize(e,t)}addHullMask(e,t){e.computeBoundingBox(),e.computeBoundingSphere();let n=new cn(e,this.hullMaskMaterial);return n.matrixAutoUpdate=!1,n.frustumCulled=!1,this.hullMaskScene.add(n),this.hullMasks.push({mesh:n,object:t,box:e.boundingBox.clone().expandByScalar(.05),sphere:e.boundingSphere}),n}_renderHullMasks(e){let t=0;ea.setFromProjectionMatrix(ta.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse));for(let n of this.hullMasks){n.object.updateWorldMatrix(!0,!1),n.mesh.matrix.copy(n.object.matrixWorld),n.mesh.matrixWorld.copy(n.object.matrixWorld),Qi.setFromMatrixPosition(e.matrixWorld).applyMatrix4(na.copy(n.object.matrixWorld).invert());let r=!n.box.containsPoint(Qi)&&ea.intersectsSphere($i.copy(n.sphere).applyMatrix4(n.object.matrixWorld));n.mesh.visible=r,r&&t++}if(this.hullMaskActive.value=+(t>0),!t)return;let n=this.hullMaskRT;this.meshRenderer.render(this.hullMaskScene,{label:`hull mask`,kind:`color`,camera:e,colorViews:[n.texture.view()],colorFormats:n.formats,clearColors:[[0,0,0,0]],depthView:n.depthTexture.view(),depthFormat:aa,clearDepth:0,cull:!1})}render(){let{scene:e,camera:t,meshRenderer:n}=this,r=this.sceneRT,i={camera:t,colorViews:r.textures.map(e=>e.view()),colorFormats:r.formats,depthView:r.depthTexture.view(),depthFormat:aa,kind:`main`};n.render(e,{...i,label:`opaque`,layerMask:1<<ra.OPAQUE,clearColors:[this.clearColor,[0,0,0,0],[0,0,0,0]],clearDepth:0,after:this.background?e=>this.background.draw(e):null});let a=P.getEncoder(),o={width:r.width,height:r.height};a.copyTextureToTexture({texture:r.texture.getGPU()},{texture:this.opaqueCopy.texture.getGPU()},o),a.copyTextureToTexture({texture:r.depthTexture.getGPU()},{texture:this.opaqueCopy.depthTexture.getGPU()},o),this._depthHalfPass||=new Zi({label:`opaque depth half`,colorFormats:[`r16float`],bindings:{srcDepth:{texture:()=>this.opaqueCopy.depthTexture}},code:`fn fragment( in: FSIn ) -> vec4f { return vec4f( textureLoad( srcDepth, vec2i( in.pos.xy ), 0 ), 0.0, 0.0, 1.0 ); }`}),this._depthHalfPass.render({colorViews:[this.opaqueDepthHalf.texture],clear:[0,0,0,0]}),this.hullMasks.length>0&&this._renderHullMasks(t),this.onBeforeWater&&this.onBeforeWater(),n.render(e,{...i,label:`water + transparent`,late:!0,layerMask:1<<ra.WATER|1<<ra.TRANSPARENT})}},sa={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16},ca={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},la={5120:127,5121:255,5122:32767,5123:65535};async function ua(e){let t;if(globalThis.__assetFile)t=await globalThis.__assetFile(e);else{let n=await fetch(e);if(!n.ok)throw Error(`GLB: `+e+` `+n.status);t=await n.arrayBuffer()}return da(t)}function da(e){let t=new DataView(e);if(t.getUint32(0,!0)!==1179937895)throw Error(`GLB: bad magic`);let n=t.getUint32(8,!0),r=null,i=null;for(let a=12;a<n;){let n=t.getUint32(a,!0),o=t.getUint32(a+4,!0);o===1313821514?r=JSON.parse(new TextDecoder().decode(new Uint8Array(e,a+8,n))):o===5130562&&(i=new Uint8Array(e,a+8,n)),a+=8+n}if(!r)throw Error(`GLB: no JSON chunk`);if(r.extensionsRequired&&r.extensionsRequired.length)throw Error(`GLB: unsupported extensions `+r.extensionsRequired.join(`, `));let a=e=>{let t=r.bufferViews[e];if(t.buffer!==0||!i)throw Error(`GLB: external buffers are not supported`);return new Uint8Array(i.buffer,i.byteOffset+(t.byteOffset||0),t.byteLength)},o=e=>{let t=r.accessors[e];if(t.sparse)throw Error(`GLB: sparse accessors are not supported`);let n=sa[t.type],i=ca[t.componentType],o=new i(t.count*n);if(t.bufferView!==void 0){let e=r.bufferViews[t.bufferView],s=a(t.bufferView),c=s.byteOffset+(t.byteOffset||0),l=i.BYTES_PER_ELEMENT,u=e.byteStride||n*l;if(u===n*l&&c%l===0)o.set(new i(s.buffer,c,t.count*n));else{let e=new DataView(s.buffer),r={5120:t=>e.getInt8(t),5121:t=>e.getUint8(t),5122:t=>e.getInt16(t,!0),5123:t=>e.getUint16(t,!0),5125:t=>e.getUint32(t,!0),5126:t=>e.getFloat32(t,!0)}[t.componentType];for(let e=0;e<t.count;e++)for(let t=0;t<n;t++)o[e*n+t]=r(c+e*u+t*l)}}return{array:o,itemSize:n,normalized:!!t.normalized,componentType:t.componentType}},s=e=>{let t=o(e);if(t.array instanceof Float32Array)return t.array;let n=new Float32Array(t.array.length),r=t.normalized?1/la[t.componentType]:1;for(let e=0;e<n.length;e++)n[e]=Math.max(t.array[e]*r,-1);return n},c=new j,l=new k,u=new D,d=new k,f=(r.nodes||[]).map(e=>{let t=e.translation||[0,0,0],n=e.rotation||[0,0,0,1],r=e.scale||[1,1,1];return e.matrix&&(c.fromArray(e.matrix).decompose(l,u,d),t=[l.x,l.y,l.z],n=[u.x,u.y,u.z,u.w],r=[d.x,d.y,d.z]),{name:e.name||``,children:e.children||[],t:t.slice(),r:n.slice(),s:r.slice(),mesh:e.mesh,skin:e.skin}}),p=(r.meshes||[]).map(e=>e.primitives.map(e=>{let t={};for(let n in e.attributes)t[n]=o(e.attributes[n]);return e.targets&&e.targets.length&&console.warn(`GLB: morph targets are ignored`),{attributes:t,indices:e.indices===void 0?null:o(e.indices).array,material:e.material,mode:e.mode??4}})),m=(r.skins||[]).map(e=>({name:e.name||``,joints:e.joints,skeleton:e.skeleton,inverseBindMatrices:e.inverseBindMatrices===void 0?fa(e.joints.length):s(e.inverseBindMatrices)})),h=(r.animations||[]).map(e=>{let t=0,n=[];for(let r of e.channels){if(r.target.node===void 0||r.target.path===`weights`)continue;let i=e.samplers[r.sampler],a=s(i.input),o=s(i.output),c=r.target.path===`rotation`?4:3;if(i.interpolation===`CUBICSPLINE`){let e=new Float32Array(a.length*c);for(let t=0;t<a.length;t++)for(let n=0;n<c;n++)e[t*c+n]=o[(t*3+1)*c+n];o=e}t=Math.max(t,a[a.length-1]),n.push({node:r.target.node,path:r.target.path,times:a,values:o,step:i.interpolation===`STEP`})}let r=1/0;for(let e of n)r=Math.min(r,e.times[0]);if(r>0&&r<1/0){for(let e of n)for(let t=0;t<e.times.length;t++)e.times[t]-=r;t-=r}return{name:e.name||`clip`,duration:t,channels:n}}),g=(r.images||[]).map(e=>({bytes:e.bufferView===void 0?null:a(e.bufferView),mimeType:e.mimeType,uri:e.uri})),_=r.scenes?r.scenes[r.scene||0]:null,v=_?_.nodes:f.map((e,t)=>t).filter(e=>!f.some(t=>t.children.includes(e)));return{json:r,nodes:f,roots:v,meshes:p,skins:m,animations:h,materials:r.materials||[],textures:r.textures||[],images:g}}function fa(e){let t=new Float32Array(e*16);for(let n=0;n<e;n++)t[n*16]=t[n*16+5]=t[n*16+10]=t[n*16+15]=1;return t}async function pa(e,t){if(globalThis.__assetImage)return globalThis.__assetImage(e,t);let n=await createImageBitmap(new Blob([e],{type:t}),{colorSpaceConversion:`none`,premultiplyAlpha:`none`}),r=new OffscreenCanvas(n.width,n.height).getContext(`2d`,{willReadFrequently:!0});r.drawImage(n,0,0);let i=n.width,a=n.height,o=r.getImageData(0,0,i,a).data;return n.close&&n.close(),{data:new Uint8Array(o.buffer,o.byteOffset,o.byteLength),width:i,height:a}}var ma=e=>`
	let sj = v.skinIndex;
	let sw = v.skinWeight;
	let sk = skinJoints[ sj.x ] * sw.x + skinJoints[ sj.y ] * sw.y + skinJoints[ sj.z ] * sw.z + skinJoints[ sj.w ] * sw.w;
	let skp = skinJoints[ sj.x + ${e}u ] * sw.x + skinJoints[ sj.y + ${e}u ] * sw.y + skinJoints[ sj.z + ${e}u ] * sw.z + skinJoints[ sj.w + ${e}u ] * sw.w;
	let lp = vec4f( v.position, 1.0 );
	let lm = v.model * sk;
	v.useWorld = true;
	v.worldPos = ( lm * lp ).xyz;
	v.worldNormal = cofactor3( lm ) * v.normal;
	v.prevWorldPos = ( v.prevModel * skp * lp ).xyz;
`;function ha({name:e,joints:t,jointBuffer:n,textures:r={},alphaMode:i=`OPAQUE`,alphaCutoff:a=.5,doubleSided:o=!1,surface:s=``,uniforms:c={},color:l=null,roughness:u=1,metalness:d=1,defines:f={},modules:p=[]}){let m={};r.albedo&&(m.chAlbedo=r.albedo),r.normal&&(m.chNormal=r.normal),r.orm&&(m.chOrm=r.orm);let h=`
#if HAS_ALBEDO
	let ca = textureSample( chAlbedo, smpAnisoRepeat, in.uv );
	s.albedo *= ca.rgb;
	s.alpha *= ca.a;
#endif
#if HAS_ORM
	let orm = textureSample( chOrm, smpAnisoRepeat, in.uv );
	s.roughness *= orm.g;
	s.metalness *= orm.b;
#endif
#if HAS_NORMAL
	let nm = textureSample( chNormal, smpAnisoRepeat, in.uv ).xyz * 2.0 - 1.0;
	s.normal = perturbNormalByMap( in.P, in.N, in.uv, nm );
#endif
${s}
`;return new _i({name:e,modules:p,attributes:{skinIndex:`vec4u`,skinWeight:`vec4f`},storage:{skinJoints:{storage:n,access:`read`}},textures:m,uniforms:c,color:l||void 0,roughness:u,metalness:d,vertex:ma(t),surface:h,side:o?`double`:`front`,alphaTest:i===`MASK`||i===`BLEND`?a:0,defines:{HAS_ALBEDO:+!!m.chAlbedo,HAS_ORM:+!!m.chOrm,HAS_NORMAL:+!!m.chNormal,...f}})}function ga(e,t,n,r,i){let a=r[0],o=r[1],s=r[2],c=r[3],l=a+a,u=o+o,d=s+s,f=a*l,p=a*u,m=a*d,h=o*u,g=o*d,_=s*d,v=c*l,y=c*u,b=c*d,x=i[0],S=i[1],C=i[2];e[t]=(1-(h+_))*x,e[t+1]=(p+b)*x,e[t+2]=(m-y)*x,e[t+3]=0,e[t+4]=(p-b)*S,e[t+5]=(1-(f+_))*S,e[t+6]=(g+v)*S,e[t+7]=0,e[t+8]=(m+y)*C,e[t+9]=(g-v)*C,e[t+10]=(1-(f+h))*C,e[t+11]=0,e[t+12]=n[0],e[t+13]=n[1],e[t+14]=n[2],e[t+15]=1}function _a(e,t,n,r,i,a){for(let o=0;o<4;o++){let s=i[a+o*4],c=i[a+o*4+1],l=i[a+o*4+2],u=i[a+o*4+3];for(let i=0;i<4;i++)e[t+o*4+i]=n[r+i]*s+n[r+4+i]*c+n[r+8+i]*l+n[r+12+i]*u}}function va(e,t,n){let r=e.times,i=e.values,a=e.path===`rotation`?4:3,o=r.length;if(o===1||t<=r[0]){for(let e=0;e<a;e++)n[e]=i[e];return}if(t>=r[o-1]){for(let e=0;e<a;e++)n[e]=i[(o-1)*a+e];return}let s=e._k||0;for(r[s]>t&&(s=0);s<o-2&&r[s+1]<=t;)s++;e._k=s;let c=e.step?0:(t-r[s])/(r[s+1]-r[s]),l=s*a,u=(s+1)*a;if(a===4){let e=i[l]*i[u]+i[l+1]*i[u+1]+i[l+2]*i[u+2]+i[l+3]*i[u+3]<0?-c:c,t=i[l]*(1-c)+i[u]*e,r=i[l+1]*(1-c)+i[u+1]*e,a=i[l+2]*(1-c)+i[u+2]*e,o=i[l+3]*(1-c)+i[u+3]*e,s=1/Math.hypot(t,r,a,o);n[0]=t*s,n[1]=r*s,n[2]=a*s,n[3]=o*s}else for(let e=0;e<3;e++)n[e]=i[l+e]+(i[u+e]-i[l+e])*c}var ya=class e{static async create(t,{materials:n=null,textureSize:r=null}={}){let i=new e(t);return await i._buildMeshes(n),i}constructor(e){this.gltf=e;let t=e.skins[0];if(!t)throw Error(`SkinnedModel: no skin`);this.skin=t;let n=e.nodes.length;this.nodeCount=n,this.joints=t.joints.length,this.rest=e.nodes.map(e=>({t:Float32Array.from(e.t),r:Float32Array.from(e.r),s:Float32Array.from(e.s)})),this.local=e.nodes.map(e=>({t:Float32Array.from(e.t),r:Float32Array.from(e.r),s:Float32Array.from(e.s)})),this.world=new Float32Array(n*16),this._localM=new Float32Array(16),this.order=[],this.parent=new Int32Array(n).fill(-1);let r=t=>{this.order.push(t);for(let n of e.nodes[t].children)this.parent[n]=t,r(n)};for(let t of e.roots)r(t);this.jointData=new Float32Array(this.joints*32),this.jointBuffer=new Xn({label:`skinJoints`,count:this.joints*2,type:`mat4x4f`}),this._first=!0,this.clips=new Map;for(let t of e.animations)this.clips.set(t.name,t);this.layers=[],this._acc=e.nodes.map(()=>({t:new Float32Array(3),r:new Float32Array(4),s:new Float32Array(3),wt:0,wr:0,ws:0})),this._tmp=new Float32Array(4),this.group=new Lt,this.group.name=`SkinnedModel`,this.meshes=[],this.materials=[],this.onClipEnd=null,this._pose()}async _buildMeshes(e){let t=this.gltf,n=new Map,r=async(e,r)=>{if(!e)return null;let i=t.textures[e.index].source,a=i+(r?`s`:`l`);if(!n.has(a)){let e=t.images[i],o=await pa(e.bytes,e.mimeType),s=new qn({label:`char`+i,width:o.width,height:o.height,format:r?`rgba8unorm-srgb`:`rgba8unorm`,data:o.data,mips:!0,usage:[`sample`,`copyDst`],sampler:`anisoRepeat`});s.getGPU(),Yi(s),n.set(a,s)}return n.get(a)},i=t.nodes.findIndex(e=>e.mesh!==void 0&&e.skin!==void 0),a=t.meshes[t.nodes[i].mesh],o=new Map;for(let n of a){let i=new N,a=n.attributes;i.setAttribute(`position`,new Wt(a.POSITION.array,3)),a.NORMAL&&i.setAttribute(`normal`,new Wt(a.NORMAL.array,3)),a.TEXCOORD_0&&i.setAttribute(`uv`,new Wt(ba(a.TEXCOORD_0),2)),i.setAttribute(`skinIndex`,new Wt(Uint32Array.from(a.JOINTS_0.array),4)),i.setAttribute(`skinWeight`,new Wt(xa(ba(a.WEIGHTS_0)),4)),n.indices&&i.setIndex(new Wt(n.indices instanceof Uint32Array||n.indices instanceof Uint16Array?n.indices:Uint32Array.from(n.indices),1)),i.computeBoundingSphere();let s=o.get(n.material);if(!s){let i=t.materials[n.material]||{},a=i.pbrMetallicRoughness||{},c={gltfMaterial:i,name:i.name||`material`,textures:{albedo:await r(a.baseColorTexture,!0),orm:await r(a.metallicRoughnessTexture,!1),normal:await r(i.normalTexture,!1)},alphaMode:i.alphaMode||`OPAQUE`},l=e&&e(c)||{};s=ha({name:`skinned-`+c.name,joints:this.joints,jointBuffer:this.jointBuffer,textures:c.textures,alphaMode:c.alphaMode,alphaCutoff:i.alphaCutoff??.5,doubleSided:!!i.doubleSided,roughness:a.roughnessFactor??1,metalness:a.metallicFactor??1,...l}),o.set(n.material,s),this.materials.push(s)}let c=new cn(i,s);c.name=`skinned:`+(t.materials[n.material]?.name||``),c.frustumCulled=!1,c.castShadow=!0,c.receiveShadow=!0,this.group.add(c),this.meshes.push(c)}}clipNames(){return[...this.clips.keys()]}clipDuration(e){let t=this.clips.get(e);return t?t.duration:0}play(e,{fade:t=.4,loop:n=!0,speed:r=1,from:i=0}={}){let a=this.clips.get(e);if(!a)throw Error(`SkinnedModel: no clip `+e);let o=this.layers.find(e=>e.clip===a&&e.target===1);if(o)return o;let s={clip:a,time:i,weight:+!this.layers.length,target:1,fade:Math.max(t,.001),loop:n,speed:r,ended:!1};for(let e of this.layers)e.target=0,e.fade=s.fade;return this.layers.push(s),s}get current(){let e=this.layers.find(e=>e.target===1);return e?e.clip.name:null}hold(){if(this._held)return;let e=this.joints,t=this.jointData;t.copyWithin(e*16,0,e*16),this.jointBuffer.write(t),this._held=!0}update(e){e===0&&(this._first=!0),this._held=!1;for(let t of this.layers){t.time+=e*t.speed;let n=t.clip.duration;t.time>=n&&(t.loop&&n>0?t.time%=n:(t.time=n,t.ended||(t.ended=!0,t.target===1&&this.onClipEnd&&this.onClipEnd(t.clip.name))));let r=e/t.fade;t.weight=t.target>t.weight?Math.min(t.target,t.weight+r):Math.max(t.target,t.weight-r)}this.layers=this.layers.filter(e=>e.target>0||e.weight>1e-4);let t=0;for(let e of this.layers)t+=e.weight;if(t>1e-4)for(let e of this.layers)e.weight/=t;this._pose()}_pose(){let e=this.nodeCount,t=this._acc,n=this._tmp;for(let n=0;n<e;n++){let e=t[n];e.wt=e.wr=e.ws=0,e.t.fill(0),e.r.fill(0),e.s.fill(0)}for(let e of this.layers)if(!(e.weight<=0))for(let r of e.clip.channels){let i=t[r.node];if(va(r,e.time,n),r.path===`rotation`){let t=i.r[0]*n[0]+i.r[1]*n[1]+i.r[2]*n[2]+i.r[3]*n[3]<0?-e.weight:e.weight;for(let e=0;e<4;e++)i.r[e]+=n[e]*t;i.wr+=e.weight}else if(r.path===`translation`){for(let t=0;t<3;t++)i.t[t]+=n[t]*e.weight;i.wt+=e.weight}else{for(let t=0;t<3;t++)i.s[t]+=n[t]*e.weight;i.ws+=e.weight}}for(let n=0;n<e;n++){let e=t[n],r=this.local[n],i=this.rest[n];for(let t=0;t<3;t++)r.t[t]=e.t[t]+i.t[t]*(1-Math.min(e.wt,1)),r.s[t]=e.s[t]+i.s[t]*(1-Math.min(e.ws,1));if(e.wr>0){let t=1-Math.min(e.wr,1),n=e.r[0]*i.r[0]+e.r[1]*i.r[1]+e.r[2]*i.r[2]+e.r[3]*i.r[3]<0?-t:t,a=e.r[0]+i.r[0]*n,o=e.r[1]+i.r[1]*n,s=e.r[2]+i.r[2]*n,c=e.r[3]+i.r[3]*n,l=1/Math.hypot(a,o,s,c);r.r[0]=a*l,r.r[1]=o*l,r.r[2]=s*l,r.r[3]=c*l}else r.r.set(i.r)}let r=this.world,i=this._localM;for(let e of this.order){let t=this.local[e];ga(i,0,t.t,t.r,t.s);let n=this.parent[e];n<0?r.set(i,e*16):_a(r,e*16,r,n*16,i,0)}let a=this.joints,o=this.jointData,s=this.skin.inverseBindMatrices;this._first||o.copyWithin(a*16,0,a*16);for(let e=0;e<a;e++)_a(o,e*16,r,this.skin.joints[e]*16,s,e*16);this._first&&=(o.copyWithin(a*16,0,a*16),!1),this.jointBuffer.write(o)}nodeWorld(e,t){let n=this.gltf.nodes.findIndex(t=>t.name===e);if(n<0)return null;let r=this.world;return t.set(r[n*16+12],r[n*16+13],r[n*16+14])}dispose(){this.jointBuffer.destroy();for(let e of this.meshes)e.geometry.dispose&&e.geometry.dispose()}};function ba(e){if(e.array instanceof Float32Array)return e.array;let t=e.normalized?1/(e.array instanceof Uint8Array?255:e.array instanceof Uint16Array?65535:1):1;return Float32Array.from(e.array,e=>e*t)}function xa(e){for(let t=0;t<e.length;t+=4){let n=e[t]+e[t+1]+e[t+2]+e[t+3];if(n>0)for(let r=0;r<4;r++)e[t+r]/=n;else e[t]=1}return e}var Sa={terrainSize:2048,terrainRes:2048,beach:{xMin:-150,xMax:170},pier:{x:55,zStart:-64,zEnd:40,deckHeight:2.3,width:2.6,headWidth:14,headDepth:7},boatDock:{position:new k(64.5,0,36.5),heading:0},village:{center:new k(40,0,-118),radius:95},reef:{center:new k(-78,0,58),radius:58},spawn:{position:new k(18,0,-60),yaw:Math.PI},start:{position:new k(53.6,0,-77),yaw:Math.PI},swellDir:new E(-.12,-1).normalize()},Ca={0:`front`,1:`back`,2:`double`,front:`front`,back:`back`,double:`double`};function wa(e){let t={...e};return t.side!==void 0&&(t.side=Ca[t.side]||`front`),t}var Ta=class extends _i{constructor(e={},t=null){let n=wa(e),r={...n.uniforms||{}};r.envMapIntensity=[`f32`,n.envMapIntensity??1],r.emissiveIntensity=[`f32`,n.emissiveIntensity??1],t&&Object.assign(r,t),super({...n,uniforms:r}),this.isSceneMaterial=!0,this.isMeshStandardMaterial=!0}get side(){return this._side}set side(e){let t=Ca[e]||`front`;t!==this._side&&this._side!==void 0&&this.version++,this._side=t}get emissiveIntensity(){return this.uniforms.emissiveIntensity.value}set emissiveIntensity(e){this.uniforms.emissiveIntensity.value=e}get envMapIntensity(){return this.uniforms.envMapIntensity.value}set envMapIntensity(e){this.uniforms.envMapIntensity.value=e}get surface(){return this._prelude()+(this._surface||``)}set surface(e){this._surface=e}_prelude(){return`	s.emissive = s.emissive * mat.emissiveIntensity;
	s.envIntensity = mat.envMapIntensity;
`}},Ea=class extends Ta{constructor(e={}){let t=e.clearcoat??0,n=e.sheen??0;super(e,{clearcoat:[`f32`,t],clearcoatRoughness:[`f32`,e.clearcoatRoughness??0],specularIntensity:[`f32`,e.specularIntensity??1],sheen:[`f32`,n],sheenColor:[`vec3f`,null],sheenRoughness:[`f32`,e.sheenRoughness??1],ior:[`f32`,e.ior??1.5]}),this.isMeshPhysicalMaterial=!0,e.sheenColor===void 0?this.uniforms.sheenColor.value=Da(0):this.uniforms.sheenColor.value=Da(e.sheenColor),t>0&&(this.defines.CLEARCOAT=1),n>0&&(this.defines.SHEEN=1)}get clearcoat(){return this.uniforms.clearcoat.value}set clearcoat(e){e>0!=!!this.defines.CLEARCOAT&&this.setDefine(`CLEARCOAT`,+(e>0)),this.uniforms.clearcoat.value=e}get clearcoatRoughness(){return this.uniforms.clearcoatRoughness.value}set clearcoatRoughness(e){this.uniforms.clearcoatRoughness.value=e}get specularIntensity(){return this.uniforms.specularIntensity.value}set specularIntensity(e){this.uniforms.specularIntensity.value=e}get sheen(){return this.uniforms.sheen.value}set sheen(e){e>0!=!!this.defines.SHEEN&&this.setDefine(`SHEEN`,+(e>0)),this.uniforms.sheen.value=e}get sheenColor(){return this.uniforms.sheenColor.value}get sheenRoughness(){return this.uniforms.sheenRoughness.value}set sheenRoughness(e){this.uniforms.sheenRoughness.value=e}get ior(){return this.uniforms.ior.value}set ior(e){this.uniforms.ior.value=e}_prelude(){return super._prelude()+`	s.clearcoat = mat.clearcoat;
	s.clearcoatRoughness = mat.clearcoatRoughness;
	s.specularIntensity = mat.specularIntensity;
	s.sheenColor = mat.sheenColor * mat.sheen;
	s.sheenRoughness = mat.sheenRoughness;
	s.ior = mat.ior;
`}};function Da(e){return e&&e.isColor?e.clone():new De().set(e)}var Oa=(e={})=>new Ta(e),ka=(e={})=>new Ea(e);function Aa(e){return e.split(/[^A-Za-z0-9]+/).filter(Boolean).map((e,t)=>t===0?e[0].toLowerCase()+e.slice(1):e[0].toUpperCase()+e.slice(1)).join(``)}var ja=class{constructor(e,t,{maxInstances:n,dynamic:r=!1,fade:i=!1}){this.name=e,this.kinds=t;let a=t.length;this.maxInstances=n,this.dynamic=r;let o=this.prefix=Aa(e),s=0,c=0;for(let e of t)s+=e.geometry.attributes.position.count,c+=e.geometry.index.count;let l=new Float32Array(s*3),u=new Float32Array(s*3),d=new Float32Array(s*4),f=new Float32Array(s),p=new Uint32Array(c);this.firstIndex=new Uint32Array(a),this.indexCount=new Uint32Array(a),this.baseVertex=new Uint32Array(a);let m=0,h=0;t.forEach((e,t)=>{let n=e.geometry,r=n.attributes.position.count;l.set(n.attributes.position.array,m*3),u.set(n.attributes.normal.array,m*3),n.attributes.aData&&d.set(n.attributes.aData.array,m*4),f.fill(t,m,m+r),p.set(n.index.array,h),this.firstIndex[t]=h,this.indexCount[t]=n.index.count,this.baseVertex[t]=m,e.triangles=n.index.count/3,e.vertices=r,m+=r,h+=n.index.count});let g=new N;g.setAttribute(`position`,new Wt(l,3)),g.setAttribute(`normal`,new Wt(u,3)),g.setAttribute(`aData`,new Wt(d,4)),g.setAttribute(`aKind`,new Wt(f,1)),g.setIndex(new Wt(p,1)),this.vertexCount=s,this.data=new Float32Array(n*16),this.instanceBuffer=new Xn({label:e+`.instances`,count:n*4,type:`vec4f`});let _=this;this.dataAttr={set needsUpdate(e){e&&_.upload()}};let v=n*2;this.list=new Uint32Array(v),this.listBuffer=new Xn({label:e+`.list`,count:v,type:`u32`}),this.baseArray=new Uint32Array(Math.max(a,4)),this.baseBuffer=new Xn({label:e+`.base`,count:this.baseArray.length,type:`u32`}),this.commands=new Uint32Array(a*5),this.indirectBuffer=new Xn({label:e+`.indirect`,count:a*5,type:`u32`,usage:[`indirect`]}),this.offsetPool=[[],[]],this.mainOffsets=[],this.shadowOffsets=[],g.indirect={buffer:this.indirectBuffer,offsets:this.mainOffsets},this.geometry=g,this.pairKind=new Uint16Array(v),this.pairId=new Uint32Array(v),this.pairs=0,this.counts=new Uint32Array(a),this.cursor=new Uint32Array(a),this.visibleInstances=0,this.visibleTriangles=0,this.shadowTriangles=0,this.mesh=null,this.fadeMesh=null,this.fadeOffsets=[],this.fadeInstances=0;let y={[o+`Instances`]:{storage:this.instanceBuffer,access:`read`},[o+`List`]:{storage:this.listBuffer,access:`read`},[o+`Base`]:{storage:this.baseBuffer,access:`read`}},b=`
fn ${o}RecordIndex( kind: u32, instance: u32 ) -> u32 { return ${o}List[ ${o}Base[ kind ] + instance ]; }
fn ${o}Record( index: u32, k: u32 ) -> vec4f { return ${o}Instances[ index * 4u + k ]; }
`;if(i){this.fadeList=new Uint32Array(v),this.fadeListBuffer=new Xn({label:e+`.fadeList`,count:v,type:`u32`}),this.fadeBaseArray=new Uint32Array(Math.max(a,4)),this.fadeBaseBuffer=new Xn({label:e+`.fadeBase`,count:this.fadeBaseArray.length,type:`u32`}),this.fadeCommands=new Uint32Array(a*5),this.fadeIndirectBuffer=new Xn({label:e+`.fadeIndirect`,count:a*5,type:`u32`,usage:[`indirect`]});let t=new N;for(let e in g.attributes)t.setAttribute(e,g.attributes[e]);t.setIndex(g.index),t.indirect={buffer:this.fadeIndirectBuffer,offsets:this.fadeOffsets},this.fadeGeometry=t,this.fadeKind=new Uint16Array(v),this.fadeVal=new Uint32Array(v),this.fadePairs=0,this.fadeCounts=new Uint32Array(a),this.fadeCursor=new Uint32Array(a),this.fadePool=[],y[o+`FadeList`]={storage:this.fadeListBuffer,access:`read`},y[o+`FadeBase`]={storage:this.fadeBaseBuffer,access:`read`},b+=`
struct ${o}FadeInfo { index: u32, fade: f32, outgoing: f32 };
// fade channel: the instance record index, its fade (0..1) and whether this draw is the
// outgoing level (1) or the incoming one (0)
fn ${o}FadeEntry( kind: u32, instance: u32 ) -> ${o}FadeInfo {
	let e = ${o}FadeList[ ${o}FadeBase[ kind ] + instance ];
	return ${o}FadeInfo( e & 0xffffffu, f32( ( e >> 24u ) & 127u ) / 127.0, f32( e >> 31u ) );
}
`}this.module=new ar({name:`batch-`+o,bindings:y,code:b})}fadeEntry(){return`${this.prefix}FadeEntry( u32( v.aKind ), v.instance )`}addFade(e,t,n,r){let i=this.fadePairs++;this.fadeKind[i]=e;let a=Math.round(Math.min(1,Math.max(0,n))*127);this.fadeVal[i]=(t&16777215|a<<24|(r?2147483648:0))>>>0,this.fadeCounts[e]++}createFadeMesh(e){let t=new cn(this.fadeGeometry,e);t.name=this.name+`.fade`,t.frustumCulled=!1,t.castShadow=!1,t.receiveShadow=!0,t.matrixAutoUpdate=!1;let n=this.fadeGeometry;return t.onBeforeRender=()=>{n.indirect.offsets=this.fadeOffsets},this.fadeMesh=t,t}recordIndex(){return`${this.prefix}RecordIndex( u32( v.aKind ), v.instance )`}record(e){return[0,1,2,3].map(t=>`${this.prefix}Record( ${e}, ${t}u )`)}createMesh(e,{castShadow:t=!1,receiveShadow:n=!0}={}){let r=new cn(this.geometry,e);r.name=this.name,r.frustumCulled=!1,r.castShadow=t,r.receiveShadow=n,r.matrixAutoUpdate=!1;let i=this.geometry;return r.onBeforeRender=(e,t,n)=>{let r=n&&(n.isOrthographicCamera||n.reversedDepth===!1);i.indirect.offsets=r?this.shadowOffsets:this.mainOffsets},this.mesh=r,r}upload(){this.instanceBuffer.write(this.data)}begin(){this.pairs=0,this.counts.fill(0),this.fadeList&&(this.fadePairs=0,this.fadeCounts.fill(0))}add(e,t){let n=this.pairs++;this.pairKind[n]=e,this.pairId[n]=t,this.counts[e]++}offsets(e,t){let n=this.offsetPool[e];return n[t]||(n[t]=Array(t).fill(0))}commit(){let e=this.kinds.length,t=this.commands,n=this.baseArray,r=this.counts,i=this.cursor,a=0,o=0,s=0,c=0,l=0;for(let c=0;c<e;c++){let e=r[c];n[c]=a,i[c]=a;let l=c*5;t[l]=this.indexCount[c],t[l+1]=e,t[l+2]=this.firstIndex[c],t[l+3]=this.baseVertex[c],t[l+4]=0,e>0&&(this.kinds[c].shadow&&s++,this.kinds[c].shadowOnly||o++),a+=e}let u=this.list,d=this.pairKind,f=this.pairId;for(let e=0;e<this.pairs;e++)u[i[d[e]]++]=f[e];let p=this.offsets(0,o),m=this.offsets(1,s),h=0,g=0;for(let t=0;t<e;t++){let e=r[t];if(e===0)continue;let n=this.kinds[t];n.shadowOnly||(p[h++]=t*20,c+=e*n.triangles),n.shadow&&(m[g++]=t*20,l+=e*n.triangles)}this.mainOffsets=p,this.shadowOffsets=m,this.geometry.indirect.offsets=p,this.fadeList&&this.commitFade(),this.visibleInstances=a,this.visibleTriangles=c,this.shadowTriangles=l,a>0&&this.listBuffer.write(u.subarray(0,a)),this.baseBuffer.write(n),this.indirectBuffer.write(t)}commitFade(){let e=this.kinds.length,t=this.fadeCommands,n=this.fadeBaseArray,r=this.fadeCounts,i=this.fadeCursor,a=0,o=0;for(let s=0;s<e;s++){let e=r[s];n[s]=a,i[s]=a;let c=s*5;t[c]=this.indexCount[s],t[c+1]=e,t[c+2]=this.firstIndex[s],t[c+3]=this.baseVertex[s],t[c+4]=0,e>0&&!this.kinds[s].shadowOnly&&o++,a+=e}let s=this.fadeList,c=this.fadeKind,l=this.fadeVal;for(let e=0;e<this.fadePairs;e++)s[i[c[e]]++]=l[e];let u=this.fadePool[o]||(this.fadePool[o]=Array(o).fill(0)),d=0,f=0;for(let t=0;t<e;t++)r[t]===0||this.kinds[t].shadowOnly||(u[d++]=t*20,f+=r[t]*this.kinds[t].triangles);this.fadeOffsets=u,this.fadeGeometry.indirect.offsets=u,this.fadeInstances=a,this.visibleTriangles+=f,a>0&&this.fadeListBuffer.write(s.subarray(0,a)),this.fadeBaseBuffer.write(n),this.fadeIndirectBuffer.write(t),this.fadeMesh&&(this.fadeMesh.visible=o>0)}dispose(){this.geometry.dispose(),this.fadeGeometry&&this.fadeGeometry.dispose();for(let e of[this.instanceBuffer,this.listBuffer,this.baseBuffer,this.indirectBuffer,this.fadeListBuffer,this.fadeBaseBuffer,this.fadeIndirectBuffer])e&&e.destroy();this.mesh&&this.mesh.removeFromParent()}},F={silverside:0,chromis:1,grunt:2,yellowtail:3,tang:4,sergeant:5,wrasse:6,parrot:7,angel:8,barracuda:9,redSnapper:10,grouper:11,tuna:12,mahi:13,mullet:14,needlefish:15,jack:16,tarpon:17,stingray:18,eagleRay:19,turtle:20},I=(e,t,n,r,i,a=.16)=>({from:e,to:t,rays:n,spiny:!0,h:r,rake:i,notch:a}),L=(e,t,n,r,i,a=.015)=>({from:e,to:t,rays:n,spiny:!1,h:r,rake:i,notch:a}),Ma={silverside:{pattern:F.silverside,body:.83,sec:2,top:[[0,.003],[.03,.016],[.1,.035],[.25,.058],[.45,.068],[.65,.056],[.85,.034],[1,.026]],bot:[[0,.003],[.03,.014],[.1,.032],[.25,.055],[.45,.064],[.65,.05],[.85,.03],[1,.024]],wid:[[0,.003],[.05,.016],[.2,.032],[.4,.036],[.7,.026],[1,.013]],mouth:{corner:.07,y:.004,tip:.006,protrude:0},eye:{u:.1,y:.014,r:.03},opercle:.22,scales:.02,scaleVis:.35,lateral:.05,arch:.1,dorsal:[I(.47,.53,5,[[0,.035],[1,.02]],[.5,.7],.125),L(.63,.74,9,[[0,.04],[1,.02]],[.6,.9])],anal:[L(.58,.78,12,[[0,.035],[1,.018]],[.6,.9])],pectoral:{u:.2,y:.02,len:.1,base:.018,rays:10,shape:`pointed`,spread:.4},pelvic:{u:.45,len:.05,rays:5},caudal:{shape:`forked`,len:.17,span:.1,fork:.5,rays:13},iris:14211264,irid:.8,metal:.65},chromis:{pattern:F.chromis,body:.76,sec:2.1,top:[[0,.005],[.03,.03],[.08,.07],[.16,.12],[.28,.158],[.42,.168],[.56,.153],[.7,.118],[.84,.074],[1,.05]],bot:[[0,.005],[.03,.024],[.08,.054],[.16,.09],[.28,.123],[.42,.133],[.56,.123],[.7,.098],[.84,.064],[1,.045]],wid:[[0,.005],[.05,.03],[.15,.05],[.3,.058],[.5,.053],[.7,.04],[.9,.024],[1,.02]],mouth:{corner:.06,y:0,tip:.004,protrude:0},eye:{u:.15,y:.05,r:.033},opercle:.27,scales:.028,scaleVis:.6,lateral:.55,arch:.15,dorsal:[I(.3,.6,12,[[0,.05],[.3,.075],[1,.07]],[.35,.5]),L(.6,.87,11,[[0,.08],[.5,.085],[1,.035]],[.6,1.1])],anal:[I(.56,.62,2,[[0,.04],[1,.06]],[.4,.5],.1),L(.62,.86,11,[[0,.08],[.4,.085],[1,.035]],[.6,1.1])],pectoral:{u:.3,y:-.01,len:.17,base:.035,rays:17,shape:`pointed`,spread:.45},pelvic:{u:.33,len:.12,rays:6},caudal:{shape:`forked`,len:.24,span:.19,fork:.35,rays:17},iris:4876952,irid:.15,metal:.15},grunt:{pattern:F.grunt,body:.81,sec:2.2,top:[[0,.005],[.03,.026],[.08,.055],[.16,.093],[.28,.13],[.42,.143],[.56,.135],[.7,.105],[.84,.068],[1,.048]],bot:[[0,.005],[.03,.02],[.08,.042],[.16,.072],[.28,.1],[.42,.11],[.56,.103],[.7,.083],[.84,.058],[1,.045]],wid:[[0,.005],[.05,.028],[.15,.05],[.3,.06],[.5,.056],[.7,.042],[.9,.026],[1,.021]],mouth:{corner:.1,y:-.012,tip:-.006,protrude:0},eye:{u:.14,y:.048,r:.026},opercle:.28,scales:.02,scaleVis:.5,lateral:.45,arch:.15,dorsal:[I(.31,.6,12,[[0,.05],[.25,.085],[1,.045]],[.3,.55],.175),L(.6,.84,15,[[0,.055],[.5,.06],[1,.03]],[.6,.95])],anal:[I(.62,.67,3,[[0,.03],[1,.055]],[.4,.5],.1),L(.67,.84,8,[[0,.065],[1,.03]],[.6,.9])],pectoral:{u:.31,y:-.02,len:.16,base:.03,rays:16,shape:`pointed`,spread:.4},pelvic:{u:.34,len:.1,rays:6},caudal:{shape:`forked`,len:.19,span:.14,fork:.55,rays:17},iris:13148224,irid:.25,metal:.25},yellowtail:{pattern:F.yellowtail,body:.77,sec:2.1,top:[[0,.004],[.03,.02],[.08,.045],[.16,.074],[.28,.099],[.42,.108],[.56,.099],[.7,.077],[.85,.051],[1,.037]],bot:[[0,.004],[.03,.016],[.08,.035],[.16,.058],[.28,.079],[.42,.089],[.56,.082],[.7,.063],[.85,.044],[1,.034]],wid:[[0,.004],[.05,.02],[.14,.036],[.28,.047],[.45,.047],[.65,.038],[.85,.026],[1,.017]],mouth:{corner:.1,y:-.008,tip:-.003,protrude:.003},eye:{u:.12,y:.038,r:.022},opercle:.26,scales:.016,scaleVis:.45,lateral:.42,arch:.12,dorsal:[I(.33,.6,10,[[0,.04],[.3,.06],[1,.04]],[.35,.55],.15),L(.6,.83,13,[[0,.045],[1,.025]],[.6,.95])],anal:[I(.62,.66,3,[[0,.025],[1,.04]],[.4,.5],.1),L(.66,.82,9,[[0,.05],[1,.025]],[.6,.9])],pectoral:{u:.3,y:-.015,len:.15,base:.025,rays:15,shape:`pointed`,spread:.4},pelvic:{u:.34,len:.09,rays:6},caudal:{shape:`forked`,len:.23,span:.165,fork:.36,rays:17},iris:14198832,irid:.35,metal:.3},tang:{pattern:F.tang,body:.8,sec:2,top:[[0,.006],[.03,.04],[.08,.1],[.16,.16],[.28,.21],[.42,.232],[.56,.22],[.7,.17],[.84,.095],[1,.042]],bot:[[0,.006],[.03,.035],[.08,.085],[.16,.14],[.28,.19],[.42,.215],[.56,.205],[.7,.16],[.84,.09],[1,.04]],wid:[[0,.005],[.05,.025],[.15,.04],[.3,.046],[.5,.043],[.7,.033],[.9,.02],[1,.015]],mouth:{corner:.04,y:.006,tip:.006,protrude:0},eye:{u:.17,y:.085,r:.026},opercle:.27,scales:0,scaleVis:0,lateral:.75,arch:.1,dorsal:[I(.22,.4,9,[[0,.04],[1,.07]],[.4,.5],.125),L(.4,.9,26,[[0,.07],[.6,.085],[1,.045]],[.55,.95])],anal:[I(.45,.52,3,[[0,.03],[1,.06]],[.4,.5],.1),L(.52,.9,24,[[0,.07],[.6,.08],[1,.045]],[.55,.95])],pectoral:{u:.3,y:0,len:.15,base:.03,rays:16,shape:`pointed`,spread:.45},pelvic:{u:.3,len:.07,rays:5},caudal:{shape:`lunate`,len:.2,span:.19,fork:.55,rays:16},iris:2767480,irid:.1,metal:.05},sergeant:{pattern:F.sergeant,body:.79,sec:2.1,top:[[0,.005],[.03,.032],[.08,.075],[.16,.13],[.28,.175],[.42,.19],[.56,.176],[.7,.138],[.84,.085],[1,.055]],bot:[[0,.005],[.03,.026],[.08,.06],[.16,.103],[.28,.143],[.42,.155],[.56,.143],[.7,.113],[.84,.073],[1,.05]],wid:[[0,.005],[.05,.03],[.15,.05],[.3,.057],[.5,.052],[.7,.04],[.9,.024],[1,.02]],mouth:{corner:.06,y:-.004,tip:0,protrude:0},eye:{u:.15,y:.055,r:.03},opercle:.28,scales:.026,scaleVis:.55,lateral:.6,arch:.15,dorsal:[I(.3,.6,13,[[0,.05],[.3,.07],[1,.065]],[.35,.5]),L(.6,.86,13,[[0,.075],[.5,.08],[1,.035]],[.6,1])],anal:[I(.56,.62,2,[[0,.04],[1,.06]],[.4,.5],.1),L(.62,.85,12,[[0,.075],[.5,.078],[1,.035]],[.6,1])],pectoral:{u:.3,y:-.01,len:.16,base:.035,rays:18,shape:`rounded`,spread:.45},pelvic:{u:.33,len:.11,rays:6},caudal:{shape:`forked`,len:.21,span:.17,fork:.6,rays:17},iris:12628064,irid:.1,metal:.15},wrasse:{pattern:F.wrasse,body:.84,sec:2,top:[[0,.004],[.03,.02],[.08,.042],[.18,.07],[.32,.088],[.5,.09],[.68,.075],[.85,.05],[1,.042]],bot:[[0,.004],[.03,.018],[.08,.038],[.18,.063],[.32,.08],[.5,.082],[.68,.068],[.85,.046],[1,.04]],wid:[[0,.004],[.05,.022],[.15,.038],[.3,.045],[.5,.043],[.7,.034],[.9,.022],[1,.018]],mouth:{corner:.07,y:-.004,tip:0,protrude:0},eye:{u:.13,y:.03,r:.02},opercle:.25,scales:.02,scaleVis:.35,lateral:.55,arch:.25,dorsal:[I(.28,.5,8,[[0,.03],[1,.035]],[.5,.6],.075),L(.5,.85,13,[[0,.038],[1,.03]],[.6,.8])],anal:[L(.56,.84,14,[[0,.03],[1,.028]],[.6,.8])],pectoral:{u:.24,y:0,len:.12,base:.024,rays:13,shape:`rounded`,spread:.5},pelvic:{u:.28,len:.06,rays:5},caudal:{shape:`truncate`,len:.16,span:.1,fork:.88,rays:13},iris:13658688,irid:.15,metal:.1},parrot:{pattern:F.parrot,body:.82,sec:2.2,top:[[0,.012],[.02,.035],[.06,.068],[.12,.098],[.22,.128],[.36,.143],[.5,.14],[.64,.118],[.78,.088],[.9,.066],[1,.058]],bot:[[0,.012],[.02,.03],[.06,.055],[.12,.083],[.22,.108],[.36,.123],[.5,.12],[.64,.103],[.78,.078],[.9,.06],[1,.055]],wid:[[0,.01],[.04,.038],[.12,.062],[.25,.077],[.45,.075],[.65,.06],[.85,.04],[1,.029]],mouth:{corner:.06,y:-.018,tip:-.012,protrude:0},eye:{u:.13,y:.052,r:.018},opercle:.27,scales:.034,scaleVis:.75,lateral:.55,arch:.3,dorsal:[I(.28,.55,9,[[0,.035],[1,.04]],[.5,.6],.075),L(.55,.84,10,[[0,.045],[1,.035]],[.6,.8])],anal:[I(.6,.64,2,[[0,.025],[1,.035]],[.5,.6],.075),L(.64,.83,9,[[0,.04],[1,.032]],[.6,.8])],pectoral:{u:.26,y:0,len:.13,base:.03,rays:13,shape:`rounded`,spread:.5},pelvic:{u:.3,len:.07,rays:5},caudal:{shape:`lunate`,len:.18,span:.14,fork:.62,rays:15},iris:13668400,irid:.1,metal:.05},angel:{pattern:F.angel,body:.82,sec:2,top:[[0,.006],[.03,.045],[.08,.11],[.16,.18],[.28,.24],[.42,.262],[.56,.25],[.7,.205],[.84,.13],[1,.06]],bot:[[0,.006],[.03,.04],[.08,.1],[.16,.165],[.28,.225],[.42,.25],[.56,.24],[.7,.198],[.84,.125],[1,.058]],wid:[[0,.005],[.05,.025],[.15,.04],[.3,.046],[.5,.043],[.7,.034],[.9,.02],[1,.016]],mouth:{corner:.05,y:.004,tip:.006,protrude:0},eye:{u:.18,y:.075,r:.026},opercle:.3,scales:.03,scaleVis:.9,lateral:.7,arch:.1,dorsal:[I(.34,.5,9,[[0,.035],[1,.07]],[.4,.55],.1),L(.5,.95,20,[[0,.09],[.7,.16],[.85,.2],[1,.06]],[.7,1.2])],anal:[I(.5,.58,3,[[0,.03],[1,.06]],[.4,.55],.1),L(.58,.95,18,[[0,.09],[.7,.15],[.85,.19],[1,.06]],[.7,1.2])],pectoral:{u:.33,y:0,len:.15,base:.035,rays:18,shape:`rounded`,spread:.4},pelvic:{u:.32,len:.14,rays:6},caudal:{shape:`rounded`,len:.18,span:.14,fork:1,rays:17},iris:13672480,irid:.05,metal:.05},barracuda:{pattern:F.barracuda,body:.87,sec:2,top:[[0,.002],[.03,.012],[.08,.025],[.16,.041],[.28,.057],[.42,.064],[.58,.063],[.72,.054],[.85,.04],[.95,.03],[1,.028]],bot:[[0,.002],[.03,.014],[.08,.028],[.16,.044],[.28,.057],[.42,.063],[.58,.061],[.72,.051],[.85,.038],[.95,.028],[1,.026]],wid:[[0,.002],[.04,.014],[.12,.028],[.25,.039],[.45,.044],[.65,.039],[.85,.028],[1,.018]],mouth:{corner:.14,y:-.006,tip:-.002,protrude:.012},eye:{u:.12,y:.018,r:.012},opercle:.24,scales:.008,scaleVis:.25,lateral:.2,arch:.05,dorsal:[I(.44,.5,5,[[0,.055],[1,.03]],[.35,.6],.1),L(.74,.8,9,[[0,.05],[1,.02]],[.55,.9])],anal:[L(.75,.81,9,[[0,.045],[1,.02]],[.55,.9])],pectoral:{u:.3,y:-.015,len:.08,base:.016,rays:12,shape:`pointed`,spread:.35},pelvic:{u:.47,len:.05,rays:6},caudal:{shape:`forked`,len:.13,span:.1,fork:.55,rays:17},iris:12107952,irid:.5,metal:.55},redSnapper:{pattern:F.redSnapper,body:.82,sec:2.15,top:[[0,.004],[.02,.02],[.06,.045],[.12,.075],[.2,.11],[.3,.145],[.42,.162],[.55,.155],[.68,.125],[.8,.09],[.9,.062],[1,.05]],bot:[[0,.004],[.02,.018],[.06,.035],[.12,.06],[.2,.09],[.3,.115],[.42,.132],[.55,.128],[.68,.1],[.8,.07],[.9,.054],[1,.048]],wid:[[0,.004],[.03,.02],[.1,.042],[.2,.058],[.35,.066],[.5,.062],[.65,.05],[.8,.034],[.92,.024],[1,.02]],mouth:{corner:.11,y:-.012,tip:-.004,protrude:.004},eye:{u:.135,y:.058,r:.022},opercle:.29,scales:.018,scaleVis:.7,lateral:.45,arch:.15,dorsal:[I(.34,.62,10,[[0,.045],[.3,.085],[1,.065]],[.3,.5],.175),L(.62,.86,14,[[0,.075],[.4,.078],[1,.035]],[.6,.95])],anal:[I(.64,.68,3,[[0,.03],[1,.05]],[.4,.5],.1),L(.68,.84,8,[[0,.075],[1,.035]],[.6,.9])],pectoral:{u:.34,y:-.02,len:.19,base:.034,rays:16,shape:`pointed`,spread:.35},pelvic:{u:.38,len:.11,rays:6},caudal:{shape:`forked`,len:.18,span:.13,fork:.78,rays:17},iris:13119520,irid:.3,metal:.25},grouper:{pattern:F.grouper,body:.84,sec:2.2,top:[[0,.006],[.03,.03],[.08,.06],[.15,.094],[.25,.128],[.38,.148],[.52,.146],[.66,.126],[.8,.094],[.92,.07],[1,.06]],bot:[[0,.006],[.03,.03],[.08,.06],[.15,.09],[.25,.12],[.38,.137],[.52,.134],[.66,.11],[.8,.08],[.92,.063],[1,.058]],wid:[[0,.006],[.04,.035],[.12,.064],[.25,.079],[.4,.081],[.6,.07],[.8,.05],[1,.03]],mouth:{corner:.16,y:-.022,tip:-.01,protrude:.008},eye:{u:.14,y:.07,r:.019},opercle:.33,scales:.011,scaleVis:.4,lateral:.55,arch:.2,dorsal:[I(.3,.6,11,[[0,.04],[.3,.07],[1,.055]],[.3,.45],.21),L(.6,.85,17,[[0,.065],[.5,.075],[1,.03]],[.55,.9])],anal:[I(.64,.68,3,[[0,.025],[1,.04]],[.4,.5],.125),L(.68,.84,8,[[0,.065],[.5,.07],[1,.035]],[.55,.9])],pectoral:{u:.33,y:-.02,len:.16,base:.04,rays:17,shape:`rounded`,spread:.4},pelvic:{u:.35,len:.12,rays:6},caudal:{shape:`rounded`,len:.16,span:.11,fork:1,rays:15},iris:10127968,irid:.05,metal:0},tuna:{pattern:F.tuna,body:.84,sec:2,top:[[0,.003],[.03,.02],[.08,.045],[.15,.075],[.26,.105],[.38,.118],[.5,.115],[.62,.095],[.74,.065],[.86,.035],[.95,.02],[1,.018]],bot:[[0,.003],[.03,.018],[.08,.04],[.15,.065],[.26,.092],[.38,.105],[.5,.102],[.62,.085],[.74,.058],[.86,.032],[.95,.018],[1,.016]],wid:[[0,.003],[.04,.025],[.12,.055],[.25,.08],[.4,.088],[.55,.08],[.7,.058],[.85,.035],[.95,.03],[1,.02]],mouth:{corner:.085,y:-.008,tip:-.003,protrude:.003},eye:{u:.1,y:.03,r:.022},opercle:.26,scales:0,scaleVis:0,lateral:.3,arch:.2,dorsal:[I(.3,.47,13,[[0,.07],[.3,.06],[1,.015]],[.45,.8],.1),L(.52,.6,12,[[0,.1],[.5,.05],[1,.015]],[.75,1.1])],anal:[L(.56,.63,12,[[0,.09],[.5,.045],[1,.012]],[.75,1.1])],pectoral:{u:.3,y:0,len:.2,base:.03,rays:12,shape:`falcate`,spread:.3},pelvic:{u:.32,len:.06,rays:5},caudal:{shape:`lunate`,len:.16,span:.25,fork:.25,rays:19},finlets:{from:.64,to:.95,dorsal:8,ventral:7},iris:12623936,irid:.9,metal:.55},mahi:{pattern:F.mahi,body:.83,sec:2,top:[[0,.016],[.005,.075],[.013,.12],[.03,.148],[.07,.16],[.18,.154],[.32,.134],[.48,.112],[.64,.088],[.8,.06],[.92,.036],[1,.026]],bot:[[0,.01],[.03,.045],[.08,.072],[.15,.09],[.3,.096],[.45,.09],[.6,.078],[.75,.06],[.9,.035],[1,.022]],wid:[[0,.008],[.04,.034],[.15,.05],[.3,.052],[.5,.045],[.7,.035],[.9,.02],[1,.015]],mouth:{corner:.075,y:-.03,tip:-.02,protrude:.004},eye:{u:.085,y:.012,r:.017},opercle:.22,scales:.007,scaleVis:.2,lateral:.25,arch:.25,dorsal:[L(.07,.97,44,[[0,.075],[.08,.105],[.3,.08],[.8,.055],[1,.03]],[.35,.9])],anal:[L(.5,.97,24,[[0,.055],[.2,.06],[1,.03]],[.5,.9])],pectoral:{u:.2,y:-.02,len:.11,base:.022,rays:16,shape:`pointed`,spread:.4},pelvic:{u:.22,len:.08,rays:6},caudal:{shape:`forked`,len:.17,span:.17,fork:.3,rays:17},iris:9079376,irid:.6,metal:.25},mullet:{pattern:F.mullet,body:.82,sec:2.15,top:[[0,.008],[.03,.03],[.08,.055],[.16,.08],[.28,.1],[.42,.107],[.56,.1],[.7,.082],[.84,.058],[1,.044]],bot:[[0,.008],[.03,.028],[.08,.05],[.16,.072],[.28,.088],[.42,.093],[.56,.086],[.7,.07],[.84,.05],[1,.04]],wid:[[0,.008],[.04,.036],[.12,.06],[.25,.072],[.42,.072],[.6,.06],[.8,.04],[1,.024]],mouth:{corner:.055,y:-.004,tip:0,protrude:0},eye:{u:.1,y:.024,r:.02},opercle:.25,scales:.024,scaleVis:.6,lateral:.3,arch:0,dorsal:[I(.44,.52,4,[[0,.06],[1,.035]],[.35,.6],.125),L(.66,.74,9,[[0,.06],[1,.025]],[.55,.9])],anal:[L(.62,.72,11,[[0,.055],[1,.025]],[.55,.9])],pectoral:{u:.27,y:.03,len:.13,base:.022,rays:16,shape:`pointed`,spread:.45},pelvic:{u:.4,len:.08,rays:6},caudal:{shape:`forked`,len:.18,span:.13,fork:.6,rays:15},iris:13154448,irid:.5,metal:.55},needlefish:{pattern:F.needlefish,body:.9,sec:2,top:[[0,.0015],[.1,.0035],[.17,.007],[.22,.017],[.28,.026],[.4,.032],[.6,.034],[.78,.03],[.9,.02],[1,.014]],bot:[[0,.0015],[.1,.0035],[.17,.007],[.22,.016],[.28,.024],[.4,.03],[.6,.032],[.78,.028],[.9,.019],[1,.013]],wid:[[0,.0015],[.1,.003],[.18,.008],[.24,.02],[.4,.026],[.7,.024],[.9,.016],[1,.012]],mouth:{corner:.2,y:0,tip:0,protrude:.006},eye:{u:.235,y:.008,r:.012},opercle:.3,scales:0,scaleVis:0,lateral:-.7,arch:0,dorsal:[L(.76,.9,14,[[0,.04],[.2,.035],[1,.018]],[.6,.95])],anal:[L(.73,.89,18,[[0,.04],[.2,.035],[1,.018]],[.6,.95])],pectoral:{u:.33,y:.006,len:.06,base:.01,rays:12,shape:`pointed`,spread:.35},pelvic:{u:.62,len:.04,rays:6},caudal:{shape:`forked`,len:.1,span:.06,fork:.75,rays:15},iris:13686984,irid:.6,metal:.55},jack:{pattern:F.jack,body:.78,sec:2,top:[[0,.004],[.03,.024],[.08,.055],[.16,.088],[.28,.114],[.42,.12],[.56,.107],[.7,.078],[.84,.042],[.94,.024],[1,.02]],bot:[[0,.004],[.03,.02],[.08,.046],[.16,.074],[.28,.098],[.42,.105],[.56,.094],[.7,.068],[.84,.037],[.94,.022],[1,.019]],wid:[[0,.004],[.05,.022],[.15,.04],[.3,.048],[.5,.044],[.7,.032],[.88,.02],[1,.016]],mouth:{corner:.09,y:-.006,tip:-.002,protrude:.002},eye:{u:.12,y:.03,r:.024},opercle:.26,scales:.008,scaleVis:.2,lateral:.35,arch:.45,dorsal:[I(.34,.46,8,[[0,.045],[.3,.05],[1,.02]],[.4,.7],.15),L(.47,.84,27,[[0,.075],[.15,.06],[1,.025]],[.55,1.05])],anal:[I(.54,.57,2,[[0,.02],[1,.03]],[.5,.6],.15),L(.58,.84,24,[[0,.065],[.15,.05],[1,.022]],[.55,1.05])],pectoral:{u:.29,y:0,len:.2,base:.024,rays:19,shape:`falcate`,spread:.35},pelvic:{u:.31,len:.07,rays:6},caudal:{shape:`forked`,len:.22,span:.19,fork:.25,rays:17},iris:13156512,irid:.7,metal:.5},tarpon:{pattern:F.tarpon,body:.8,sec:2.05,top:[[0,.004],[.03,.02],[.08,.045],[.16,.075],[.28,.1],[.42,.11],[.56,.102],[.7,.08],[.84,.052],[1,.036]],bot:[[0,.004],[.03,.022],[.08,.05],[.16,.078],[.28,.098],[.42,.105],[.56,.098],[.7,.077],[.84,.05],[1,.034]],wid:[[0,.004],[.05,.025],[.15,.044],[.3,.052],[.5,.05],[.7,.04],[.88,.026],[1,.018]],mouth:{corner:.13,y:.004,tip:.018,protrude:.014},eye:{u:.09,y:.028,r:.022},opercle:.22,scales:.05,scaleVis:1,lateral:.05,arch:.05,dorsal:[L(.45,.56,13,[[0,.07],[.6,.06],[.93,.05],[1,.2]],[.45,.95])],anal:[L(.64,.78,20,[[0,.07],[.3,.05],[1,.02]],[.5,.95])],pectoral:{u:.24,y:-.06,len:.13,base:.02,rays:13,shape:`pointed`,spread:.5},pelvic:{u:.43,len:.08,rays:9},caudal:{shape:`forked`,len:.2,span:.17,fork:.35,rays:19},iris:12632240,irid:.3,metal:.8},stingray:{pattern:F.stingray,body:1,eye:{u:.3,y:.05,r:.012},opercle:.4,mouth:{corner:.1,y:-.03,tip:-.03},lateral:0,arch:0,scales:0,scaleVis:0,iris:6316096,irid:0,metal:0},eagleRay:{pattern:F.eagleRay,body:1,eye:{u:.2,y:.05,r:.014},opercle:.3,mouth:{corner:.1,y:-.03,tip:-.03},lateral:0,arch:0,scales:0,scaleVis:0,iris:4210752,irid:0,metal:0},turtle:{pattern:F.turtle,body:1,eye:{u:.1,y:.04,r:.013},opercle:.2,mouth:{corner:.05,y:0,tip:0},lateral:0,arch:0,scales:0,scaleVis:0,iris:3153936,irid:0,metal:0}},Na={silverside:{back:7178874,flank:12897486,belly:15133418,fin:11056302,edge:10003616,rough:.3},chromis:{back:1522296,flank:2581688,belly:5605572,fin:2974384,edge:791588,rough:.4},grunt:{back:11045420,flank:14466106,belly:15130032,fin:14199856,edge:13146660,rough:.4},yellowtail:{back:5663378,flank:10397374,belly:15722212,fin:14468726,edge:14860352,rough:.35},tang:{back:1190252,flank:2245280,belly:2771624,fin:2375574,edge:6988508,rough:.45},sergeant:{back:12889148,flank:13028028,belly:15132380,fin:11184792,edge:9079424,rough:.4},wrasse:{back:13941790,flank:14994492,belly:15658708,fin:14469782,edge:13152368,rough:.4},parrot:{back:1927756,flank:3054202,belly:7126172,fin:3971706,edge:13400666,rough:.4},angel:{back:921106,flank:1184278,belly:1447450,fin:921106,edge:2892816,rough:.45},barracuda:{back:3556940,flank:11844800,belly:15133420,fin:5923940,edge:2896948,rough:.3},redSnapper:{back:12073532,flank:14183018,belly:15649988,fin:13384756,edge:12069924,rough:.33},grouper:{back:8020552,flank:11836540,belly:14208180,fin:7232064,edge:3944484,rough:.4},tuna:{back:923176,flank:6714506,belly:14080734,fin:1975856,edge:1448482,rough:.28},mahi:{back:1203306,flank:13481258,belly:15721114,fin:2907292,edge:1854620,rough:.3},mullet:{back:4741206,flank:11844798,belly:15133418,fin:8686732,edge:7107700,rough:.33},needlefish:{back:3569260,flank:11848908,belly:15659762,fin:7771790,edge:4613740,rough:.3},jack:{back:5666444,flank:12372176,belly:15133934,fin:8819868,edge:3949644,rough:.3},tarpon:{back:3558492,flank:13949660,belly:15659250,fin:8819868,edge:5002844,rough:.28},stingray:{back:7102540,flank:8023126,belly:14210768,fin:4997686,edge:9075814,rough:.5},eagleRay:{back:1316894,flank:1843240,belly:14738146,fin:1053720,edge:2764342,rough:.35},turtle:{back:4076064,flank:8808506,belly:13154436,fin:4866616,edge:10130048,rough:.45}},R={BODY:0,DORSAL1:1,DORSAL2:2,ANAL:3,CAUDAL:4,PECTORAL:5,PELVIC:6,FINLET:7,EYE:8,MOUTH:9,FLESH:10,ICE:11,LEAF:12,SHELL:13,FILLET:14,DISC:15,WHIP:16,CARAPACE:17,SKIN:18,FLIPPER:19},Pa=Math.PI*2,Fa=(e,t)=>{if(t<=e[0][0])return e[0][1];for(let n=1;n<e.length;n++)if(t<=e[n][0]){let r=e[n-1],i=e[n],a=(t-r[0])/(i[0]-r[0]),o=a*a*(3-2*a);return r[1]+(i[1]-r[1])*(.5*a+.5*o)}return e[e.length-1][1]},Ia=(e,t,n)=>e+(t-e)*n,La=(e,t,n)=>Math.max(t,Math.min(n,e)),Ra=(e,t,n)=>{let r=La((n-e)/(t-e),0,1);return r*r*(3-2*r)},za=class{constructor(){this.pos=[],this.dat=[],this.idx=[],this.seams=[]}v(e,t,n,r,i,a,o){return this.pos.push(e,t,n),this.dat.push(r,i,a,o),this.pos.length/3-1}tri(e,t,n){this.idx.push(e,t,n)}quad(e,t,n,r){this.idx.push(e,t,r,t,n,r)}build(){let e=new N;e.setAttribute(`position`,new M(this.pos,3)),e.setAttribute(`aData`,new M(this.dat,4)),e.setIndex(this.idx),e.computeVertexNormals();let t=e.attributes.normal.array;for(let[e,n]of this.seams){let r=t[e*3]+t[n*3],i=t[e*3+1]+t[n*3+1],a=t[e*3+2]+t[n*3+2],o=Math.hypot(r,i,a)||1;r/=o,i/=o,a/=o,t[e*3]=t[n*3]=r,t[e*3+1]=t[n*3+1]=i,t[e*3+2]=t[n*3+2]=a}return e.computeBoundingSphere(),e}};function Ba(e,t){return{T:Fa(e.top,t),B:Fa(e.bot,t),W:Fa(e.wid,t),e:2/e.sec}}function Va(e,t,n){let r=Math.sin(t),i=Math.cos(t);return n[0]=e.W*Math.sign(r)*Math.abs(r)**+e.e,n[1]=(i>=0?e.T:e.B)*Math.sign(i)*Math.abs(i)**+e.e,n}function Ha(e,t){let n=[0,0],r=[0,0];Va(e,0,n);let i=0;for(let a=1;a<=24;a++)Va(e,t*a/24,r),i+=Math.hypot(r[0]-n[0],r[1]-n[1]),n[0]=r[0],n[1]=r[1];return i}function Ua(e,t){let n=t>=0?e.T:e.B,r=Math.min(1,Math.abs(t)/Math.max(n,1e-4)),i=2/e.e;return e.W*Math.max(0,1-r**+i)**(1/i)}function Wa(e,t){let n=e.e,r=t>=0?La(t/Math.max(e.T,1e-4),0,.97)**(1/n):-(La(-t/Math.max(e.B,1e-4),0,.97)**(1/n));return Math.acos(r)}function Ga(e,t,n,r){let i=[34,16,7,4][t],a=[];for(let e=0;e<=i;e++){let t=e/i;a.push(.6*t**1.55+.4*t)}a[0]=[.006,.014,.03,.05][t],t<2&&(e=>{let t=1,n=1/0;for(let r=1;r<a.length-1;r++){let i=Math.abs(a[r]-e);i<n&&(n=i,t=r)}a[t]=e})(e.mouth.corner);let o=a.filter(e=>e>=n-1e-6&&e<=r+1e-6);return o[0]>n+1e-4&&n>0&&o.unshift(n),o[o.length-1]<r-1e-4&&o.push(r),o}function Ka(e,t,n){let r=n.lod,i=t.body,a=e=>.5-e*i,o=n.u0??0,s=n.u1??1,c=[26,14,7,5][r],l=Ga(t,r,o,s),u=n.mouth&&o===0,d=t.mouth,f=d.corner,p=e=>Ia(d.tip,d.y,Math.min(1,e/f)),m=Ba(t,f),h=Wa(m,d.y),g=La(Math.round(c*h/Math.PI),3,c-3),_=c-g,v=e=>u?1-Ra(f*.8,f*1.3,e):0,y=[],b=[0,0];for(let n of l){let r=Ba(t,n),o=n<f?Wa(r,p(n)):Wa(r,d.y*(r.T+r.B)/(m.T+m.B)),s=a(n),c={u:n,upper:[],lower:[]},l=v(n),u=Ha(r,Math.PI);for(let t=0;t<=g;t++){let a=-o+2*o*t/g;Va(r,a,b);let l=Ha(r,Math.abs(a)),u=b[1]>=0?b[1]/Math.max(r.T,1e-4):b[1]/Math.max(r.B,1e-4);c.upper.push(e.v(b[0],b[1],s,n*i,R.BODY,l,u))}for(let t=0;t<=_;t++){let a=o+(Pa-2*o)*t/_;Va(r,a,b);let d=a>Math.PI?Pa-a:a,p=Math.min(u,Ha(r,d)),m=b[1]>=0?b[1]/Math.max(r.T,1e-4):b[1]/Math.max(r.B,1e-4),h=(t===0||t===_)&&n>=f?0:l;c.lower.push(e.v(b[0],b[1],s,n*i,R.BODY+.9*h,p,m))}e.seams.push([c.upper[g],c.lower[0]],[c.upper[0],c.lower[_]]),c.c=r,c.z=s,c.phiM=o,c.wj=l,c.jawFwd=0,y.push(c)}for(let t=0;t<y.length-1;t++){let n=y[t],r=y[t+1];for(let t=0;t<g;t++)e.quad(n.upper[t],n.upper[t+1],r.upper[t+1],r.upper[t]);for(let t=0;t<_;t++)e.quad(n.lower[t],n.lower[t+1],r.lower[t+1],r.lower[t])}let x=y[0],S=y[y.length-1];if(o===0){let t=.5,n=p(0),r=Math.min(x.c.T,x.c.B)*.3,a=e.v(0,n+r*.5,t,0,R.BODY,0,0),o=e.v(0,n-r*.5,t+(u?d.protrude:0),0,R.BODY+.9*!!u,0,0);for(let t=0;t<g;t++)e.tri(a,x.upper[t+1],x.upper[t]);for(let t=0;t<_;t++)e.tri(o,x.lower[t+1],x.lower[t]);if(u||(e.tri(a,x.upper[0],o),e.tri(a,o,x.upper[g])),u){let t=[],n=[],r=y.filter(e=>e.u<=f+1e-6),s=e=>Math.min(1,e/f);for(let a of r){let r=.45*(1-s(a.u)),o=p(a.u),c=a.upper[g],l=a.upper[0],u=e.pos[c*3],d=e.pos[l*3],f=e.pos[c*3+1],m=a.c.T,h=a.c.B,_=s(a.u);t.push([e.v(u*.97,f,a.z,a.u*i,R.MOUTH,_,0),e.v(0,o+r*(m-o)*.8,a.z-.004,a.u*i,R.MOUTH,_,0),e.v(d*.97,f,a.z,a.u*i,R.MOUTH,_,0)]);let v=a.wj,y=a.z+a.jawFwd;n.push([e.v(u*.97,f,y,a.u*i,R.MOUTH+.9*v,_,0),e.v(0,o-r*(o+h)*.8,y-.004,a.u*i,R.MOUTH+.9*v,_,0),e.v(d*.97,f,y,a.u*i,R.MOUTH+.9*v,_,0)])}for(let r=0;r<t.length-1;r++){let i=t[r],a=t[r+1];e.quad(i[0],i[1],a[1],a[0]),e.quad(i[1],i[2],a[2],a[1]);let o=n[r],s=n[r+1];e.quad(o[1],o[0],s[0],s[1]),e.quad(o[2],o[1],s[1],s[2])}let c=t[0],l=n[0];e.tri(a,c[1],c[0]),e.tri(a,c[2],c[1]),e.tri(o,l[0],l[1]),e.tri(o,l[1],l[2])}}else qa(e,x,g,_,i,!0);if(s>=1){let t=e.v(0,0,S.z-.004,i,R.BODY,0,0);for(let n=0;n<g;n++)e.tri(t,S.upper[n],S.upper[n+1]);for(let n=0;n<_;n++)e.tri(t,S.lower[n],S.lower[n+1])}else qa(e,S,g,_,i,!1);return y}function qa(e,t,n,r,i,a){let o=[...t.upper,...t.lower.slice(1,r)].map(n=>{let r=e.pos[n*3],a=e.pos[n*3+1];return e.v(r,a,t.z,t.u*i,R.FLESH,r,a)}),s=e.v(0,(t.c.T-t.c.B)*.3,t.z,t.u*i,R.FLESH,0,(t.c.T-t.c.B)*.3);for(let t=0;t<o.length;t++){let n=o[t],r=o[(t+1)%o.length];a?e.tri(s,r,n):e.tri(s,n,r)}}function Ja(e,t,n,r,i,a,o){let s=[];for(let e=0;e<n.length;e++)if(s.push({...n[e],dip:0,id:a[e]}),e<n.length-1){let t=n[e],i=n[e+1],o=(e,t)=>[(e[0]+t[0])/2,(e[1]+t[1])/2,(e[2]+t[2])/2];s.push({b:o(t.b,i.b),t:o(t.t,i.t),ub:(t.ub+i.ub)/2,ut:(t.ut+i.ut)/2,dip:r,id:(a[e]+a[e+1])/2})}for(let n of[!1,!0]){let r=[];for(let n of s){let a=[],o=1-n.dip;for(let r=0;r<=i;r++){let s=r/i*o;a.push(e.v(Ia(n.b[0],n.t[0],s),Ia(n.b[1],n.t[1],s),Ia(n.b[2],n.t[2],s),Ia(n.ub,n.ut,s),t,s,n.id))}r.push(a)}for(let t=0;t<r.length-1;t++)for(let a=0;a<i;a++){let i=r[t][a],s=r[t+1][a],c=r[t+1][a+1],l=r[t][a+1];n===o?e.quad(i,s,c,l):e.quad(s,i,l,c)}}}function Ya(e,t){if(e<=t)return[...Array(e).keys()];let n=[];for(let r=0;r<t;r++)n.push(Math.round(r*(e-1)/(t-1)));return n}function Xa(e,t,n,r,i){let a=t.body,o=e=>.5-e*a,s=i.pose===`dead`,c=[3,1,1,1][i.lod];n.forEach((n,l)=>{let u=r>0?n.spiny?R.DORSAL1:R.DORSAL2:R.ANAL,d=Ya(n.rays,[40,7,3,2][i.lod]),f=s?n.spiny?.42:.22:0;Ja(e,u,d.map(e=>{let i=n.rays>1?e/(n.rays-1):0,c=Ia(n.from,n.to,i),l=Ba(t,c),u=r>0?l.T*.9:-l.B*.9,d=Fa(n.h,i)+(r>0?l.T:l.B)*.1,p=Ia(n.rake[0],n.rake[1],i);p=Ia(p,1.45,f),d*=s?n.rays>30?.85:.95:1;let m=[0,u+r*d*Math.cos(p),o(c)-d*Math.sin(p)];return{b:[0,u,o(c)],t:m,ub:c*a,ut:c*a+d*Math.sin(p)}}),i.lod>=2?0:n.notch,c,d.map(e=>e+l*40),r<0)})}function Za(e,t,n){let r=t.caudal,i=t.body,a=.5-i+.014,o=Ba(t,1),s=Math.min(o.T,o.B)*.9,c=n.pose===`dead`,l=r.rays,u=Ya(l,[40,9,5,3][n.lod]),d=r.span*(c?.93:1),f=u.map(e=>{let t=-1+2*e/(l-1),n=Math.abs(t),o,c;return r.shape===`rounded`?(o=d*t*.95,c=r.len*(1-.3*t*t)):r.shape===`truncate`?(o=d*t,c=r.len*(1-.05*t*t)*Ia(r.fork,1,n)):r.shape===`lunate`?(o=d*t*(.75+.25*n),c=r.len*(r.fork+(1-r.fork)*n**1.8)):(o=d*t,c=r.len*(r.fork+(1-r.fork)*n**1.3)),{b:[0,s*t,a],t:[0,o,a-.014-c],ub:i-.014,ut:i+c}});Ja(e,R.CAUDAL,f,n.lod>=2?0:.05,[3,1,1,1][n.lod],u,!1)}function Qa(e,t,n,r,i){let a=t.body,o=e=>.5-e*a,s=i.pose===`dead`,c=Ba(t,n.u),l=n.rays,u=Ya(l,[24,5,3,2][i.lod]),d=[2,1,1,1][i.lod],f=r===R.PELVIC;for(let p of[1,-1]){let m=u.map(e=>{let t=l>1?e/(l-1):0,r,i,u,d,m;if(f)r=-c.B*.88,i=p*(c.W*.22+t*c.W*.12),u=Ia(-.35,-.75,t),d=n.len*(1-.45*t),m=s?.14:.35;else{r=n.y+n.base*(.5-t),i=p*Ua(c,r)*.94;let e=n.shape;u=e===`falcate`?Ia(.05,-.55,t):e===`pointed`?Ia(.1,-.85,t):Ia(.25,-1.1,t),d=n.len*(e===`falcate`?1-.85*t**.55:e===`pointed`?1-.62*t**.9:.62+.38*Math.sin(Math.PI*(.15+.85*t))),m=s?.16:n.spread,s&&(u=u*.6-.08)}let h=[p*Math.sin(m)*Math.cos(u),Math.sin(u),-Math.cos(m)*Math.cos(u)],g=o(n.u);return{b:[i,r,g],t:[i+h[0]*d,r+h[1]*d,g+h[2]*d],ub:n.u*a,ut:n.u*a-h[2]*d}}),h=e.pos.length/3;Ja(e,r,m,i.lod>=2?0:.035,d,u,p<0);for(let n=h;n<e.pos.length/3;n++){let r=e.pos[n*3],i=e.pos[n*3+1],o=e.pos[n*3+2],s=Ua(Ba(t,La((.5-o)/a,0,1)),i)+.004;Math.abs(r)<s&&(e.pos[n*3]=p*s)}}}function $a(e,t,n){let r=t.finlets,i=t.body,a=e=>.5-e*i;for(let[n,o]of[[r.dorsal,1],[r.ventral,-1]])for(let s=0;s<n;s++){let c=Ia(r.from,r.to,(s+.5)/n),l=Ba(t,c),u=o>0?l.T*.85:-l.B*.85,d=(r.to-r.from)/n*.75,f=.006+(o>0?l.T:l.B)*.12;for(let t of[!1,!0]){let n=e.v(0,u,a(c),c*i,R.FINLET,0,0),r=e.v(0,u,a(c+d),(c+d)*i,R.FINLET,0,1),s=e.v(0,u+o*f,a(c+d*1.6),(c+d*1.6)*i,R.FINLET,1,.5);o>0===t?e.tri(n,r,s):e.tri(n,s,r)}}}function eo(e,t,n){let r=t.eye,i=t.body,a=r.u,o=.5-a*i,s=Ba(t,a),c=r.r,l=n.lod===0?18:10,u=n.lod===0?5:2,d=.34*c;for(let t of[1,-1]){let n=Ua(s,r.y),f=new k(t,.06,.22).normalize(),p=new k(0,1,0).addScaledVector(f,-f.y).normalize(),m=new k().crossVectors(f,p),h=new k(t*(n-c*.12),r.y,o),g=[];for(let n=0;n<=u;n++){let r=n/u,o=[],s=n===0?1:l;for(let n=0;n<s;n++){let s=n/l*Pa,u=Math.cos(s)*r,g=Math.sin(s)*r,_=d*(1-r*r)+c*.12,v=h.x+p.x*g*c+m.x*u*c+f.x*_,y=h.y+p.y*g*c+m.y*u*c+f.y*_,b=h.z+p.z*g*c+m.z*u*c+f.z*_;o.push(e.v(v,y,b,a*i,R.EYE,u*t,g))}g.push(o)}for(let n=0;n<u;n++)for(let r=0;r<l;r++){let i=(r+1)%l;if(n===0)t>0?e.tri(g[0][0],g[1][r],g[1][i]):e.tri(g[0][0],g[1][i],g[1][r]);else{let a=g[n][r],o=g[n][i],s=g[n+1][i],c=g[n+1][r];t>0?e.quad(a,c,s,o):e.quad(a,o,s,c)}}}}function to(e,t={}){let n={lod:0,pose:`swim`,...t},r=n.lod;n.mouth=n.mouth??(r<2&&n.pose===`dead`);let i=new za,a=n.u0??0,o=n.u1??1;Ka(i,e,n);let s=e=>e>=a&&e<=o;return n.fins!==!1&&(Xa(i,e,(e=>r<3?e:e.slice(-1))(e.dorsal.filter(e=>s(e.from))),1,n),r<3&&Xa(i,e,e.anal.filter(e=>s(e.from)),-1,n),o>=1&&Za(i,e,n),s(e.pectoral.u)&&r<3&&Qa(i,e,e.pectoral,R.PECTORAL,n),e.pelvic&&s(e.pelvic.u)&&r<2&&Qa(i,e,e.pelvic,R.PELVIC,n),e.finlets&&r<2&&o>=1&&$a(i,e,n)),(n.eyes??r===0)&&s(e.eye.u)&&eo(i,e,n),i.build()}function no(e,{lod:t=0}={}){let n=new za,r=e.body,i=e=>.5-e*r,a=e.opercle+.02,o=[16,7][t],s=[8,4][t],c=(Ba(e,a).T+Ba(e,a).B)*.8,l=t=>{let n=(t-a)/(1-a),r=Ba(e,t);return Math.max((r.T+r.B)*.55,c*(1-.72*n**1.1)*(1-.15*(1-n)*(1-n)))},u=(t,n)=>{let r=Ba(e,t);return Math.max(.004,r.W*.5*(1-.75*n*n))},d=(e,t)=>.012*t*t*(1-.5*e),f=[],p=[];for(let e=0;e<=o;e++){let t=Ia(a,1,(e/o)**.85),c=l(t),m=i(t),h=[],g=[];for(let i=-s;i<=s;i++){let a=Math.abs(i/s),o=i/s*c,l=m-(e===0?.04*a*a:0),f=d(t,a),p=u(t,a);h.push(n.v(o,f+p*.5,l,t*r,R.FILLET,i/s,l)),g.push(n.v(o,f-p*.5,l,t*r,R.BODY,Math.abs(o),1-2*a))}f.push(h),p.push(g)}let m=2*s;for(let e=0;e<o;e++)for(let t=0;t<m;t++)n.quad(f[e][t],f[e][t+1],f[e+1][t+1],f[e+1][t]),n.quad(p[e][t+1],p[e][t],p[e+1][t],p[e+1][t+1]);let h=(e,t,r)=>{for(let i=0;i<e.length-1;i++)r?n.quad(e[i+1],e[i],t[i],t[i+1]):n.quad(e[i],e[i+1],t[i+1],t[i])},g=(e,t)=>e.map(e=>e[t]);h(f[0],p[0],!1),h(g(f,0),g(p,0),!1),h(g(f,m),g(p,m),!0);let _=e.caudal,v=[13,5][t],y=i(1)+.01,b=l(1)*.9,x=[],S=[];for(let e=0;e<v;e++){let t=-1+2*e/(v-1),n=Math.abs(t),i=_.len*(_.shape===`rounded`||_.shape===`truncate`?1-.2*t*t:Ia(_.fork,1,n**1.3))*.9;x.push({b:[b*t,d(1,n),y],t:[_.span*.8*t,d(1,n)+.004,y-i],ub:r,ut:r+i}),S.push(e)}return Ja(n,R.CAUDAL,x,.08,1,S,!0),n.build()}var ro=new ar({name:`lodFade`,code:`
// Bayer 4x4 threshold in (0, 1): bit-interleaved formula of
//   0  8  2 10 / 12  4 14  6 / 3 11  1  9 / 15  7 13  5
fn bayer4( pixel: vec2f ) -> f32 {
	let f = frame.frameIndex;
	// shift the pattern by a different offset every frame (all 16 over 16 frames)
	let p = vec2u( pixel ) + vec2u( f * 3u, ( f >> 2u ) * 1u );
	let x0 = p.x & 1u; let x1 = ( p.x >> 1u ) & 1u;
	let y0 = p.y & 1u; let y1 = ( p.y >> 1u ) & 1u;
	let v = ( ( x0 ^ y0 ) << 3u ) | ( y0 << 2u ) | ( ( x1 ^ y1 ) << 1u ) | y1;
	return ( f32( v ) + 0.5 ) / 16.0;
}

fn lodFadeVisible( pixel: vec2f, fade: f32, outgoing: bool ) -> bool {
	let t = bayer4( pixel );
	return select( ( t < fade ), ( t >= fade ), outgoing );
}
`});function io(e,t,n){let r=(e-t)/Math.max(n-t,1e-6);return r<=0?0:r>=1?1:r*r*(3-2*r)}var ao=8,oo=Object.keys(F).sort((e,t)=>F[e]-F[t]);function so(){let e=[],t=e=>new De(e);for(let n of oo){let r=Ma[n],i=Na[n],a=t(i.back),o=t(i.flank),s=t(i.belly),c=t(i.fin),l=t(i.edge),u=t(r.iris),d=r.body;e.push(new A(a.r,a.g,a.b,r.metal*.55),new A(o.r,o.g,o.b,r.irid),new A(s.r,s.g,s.b,i.rough),new A(c.r,c.g,c.b,r.mouth.tip),new A(l.r,l.g,l.b,r.scales),new A(u.r,u.g,u.b,r.scaleVis),new A(.5-r.eye.u*d,r.eye.y,r.eye.r,.5-r.opercle*d),new A(r.lateral,r.arch,.5-r.mouth.corner*d,r.mouth.y))}return new tr(`FishSkin`,{rows:[`vec4f[${e.length}]`,e]},{label:`fishSkin`})}var co=null,lo=()=>co||=so(),uo=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},fo=e=>uo(F[e]),z=e=>uo(R[e]),po=null;function mo(){return po||(po=new ar({name:`fish`,deps:[Pr,ro],uniforms:lo(),uniformName:`fishSkin`,code:`
fn fishRotateQ( q: vec4f, v: vec3f ) -> vec3f { return v + cross( q.xyz, cross( q.xyz, v ) + v * q.w ) * 2.0; }
fn fishRow( pattern: f32, k: i32 ) -> vec4f { return fishSkin.rows[ clamp( i32( pattern ), 0, ${oo.length-1} ) * ${ao} + k ]; }
fn fishPartOf( d: vec4f ) -> f32 { return floor( d.y + 0.01 ); }
fn fishJawOf( d: vec4f ) -> f32 { return max( fract( d.y + 0.01 ) - 0.01, 0.0 ) / 0.9; }

fn fishHash( p: vec2f ) -> f32 { return fract( sin( dot( p, vec2f( 127.1, 311.7 ) ) ) * 43758.5453 ); }

// value noise 2D (cheap, for blotches and skin variation)
fn fishVnoise( p: vec2f ) -> f32 {
	let i = floor( p ); let f = fract( p );
	let w = f * f * ( 3.0 - f * 2.0 );
	let a = fishHash( i ); let b = fishHash( i + vec2f( 1.0, 0.0 ) ); let c = fishHash( i + vec2f( 0.0, 1.0 ) ); let d = fishHash( i + vec2f( 1.0, 1.0 ) );
	return mix( mix( a, b, w.x ), mix( c, d, w.x ), w.y );
}

// posterior edge of the gill cover (local z) at height fraction h: convex backward, sweeping
// forward under the throat
fn fishOpercleEdge( zOp: f32, h: f32 ) -> f32 { return zOp - 0.028 * ( 1.0 - h * h ) + smoothstep( -0.35, -1.0, h ) * 0.07; }
fn fishOpercleMask( h: f32 ) -> f32 { return smoothstep( -0.98, -0.9, h ) * ( 1.0 - smoothstep( 0.45, 0.62, h ) ); }

fn fishBand( x: f32, center: f32, width: f32, soft: f32 ) -> f32 { return 1.0 - smoothstep( width, width + soft, abs( x - center ) ); }

// Deformation as a function of the phase (evaluated for this and the previous frame):
// fish: travelling body wave (amplitude grows toward the tail) plus the turning bend,
// sculling pectorals; rays: the disc margins undulate (stingray) or flap (eagle ray);
// turtle: the front flippers stroke, the hind ones paddle.
// d = aData, p = rest position, amp = wave amplitude, bend = turning bend at this vertex
fn fishSwimOffset( ph: f32, d: vec4f, p: vec3f, env: f32, amp: f32, bend: f32, eagle: bool ) -> vec3f {
	let u = d.x;
	let part = fishPartOf( d );
	let isDisc = part == ${z(`DISC`)};
	let isFlip = part == ${z(`FLIPPER`)};
	let turtle = part > ${uo(R.WHIP+.5)};
	let side = d.z; // rays: distance from the midline; flippers: along the flipper
	let lat = sin( ph - u * 5.6 ) * env * amp + bend;
	let flap = select( 0.0, sin( ph * 0.7 + 1.3 ) * d.z * 0.035, part == ${z(`PECTORAL`)} );
	let fish = vec3f( lat + flap * sign( p.x ), 0.0, 0.0 );
	let k = select( 8.0, 1.2, eagle );
	let disc = vec3f( 0.0, sin( ph - u * k ) * pow( side, 1.6 ) * amp, 0.0 );
	let front = d.w < 1.5;
	let stroke = vec3f( 0.0, sin( ph ) * select( 0.07, 0.3, front ), cos( ph ) * select( 0.0, 0.14, front ) ) * side;
	return select( select( select( fish, vec3f( 0.0 ), turtle ), stroke, isFlip ), disc, isDisc );
}

// eye colour: pupil, iris with radial streaks, dark rim
fn fishEyeCol( r: f32, ang: f32, irisC: vec3f, cloudy: f32 ) -> vec3f {
	let streak = sin( ang * 26.0 ) * 0.5 + 0.5;
	let irisL = dot( irisC, vec3f( 0.3, 0.59, 0.11 ) );
	let iris = irisC * min( 1.0, 0.36 / max( irisL, 1e-3 ) ) * mix( 0.6, 1.05, streak ) * ( smoothstep( 0.55, 0.72, r ) * 0.45 + 0.5 );
	let ring = smoothstep( 0.8, 0.97, r );
	var e = mix( iris, vec3f( 0.025, 0.025, 0.028 ), ring );
	e = mix( e, vec3f( 0.004, 0.005, 0.007 ), 1.0 - smoothstep( 0.5, 0.56, r ) );
	// cloudy eyes of fish out of the water for a while
	e = mix( e, vec3f( 0.42, 0.44, 0.46 ), cloudy * 0.55 * ( 1.0 - smoothstep( 0.7, 1.0, r ) ) );
	return e;
}
`}),po)}var ho={vFishLocal:`vec3f`,vFishData:`vec4f`,vFishInfo:`vec4f`,vFishFlags:`vec4f`,vFishFade:`vec2f`};function go(e,t){let n;n=t?`let fe = ${e.fadeEntry()};\n\tlet ri = fe.index;\n\to.vFishFade = vec2f( fe.fade, fe.outgoing );`:`let ri = ${e.recordIndex()};\n\to.vFishFade = vec2f( 1.0, 0.0 );`;let r=e.record(`ri`);return`
	${n}
	let r0 = ${r[0]}; let q = ${r[1]}; let r2 = ${r[2]}; let r3 = ${r[3]};`}function _o(e,t){return`
	${go(e,t)}
	let d = v.aData;
	let u = d.x;
	var p = v.position;
	o.vFishLocal = p;
	o.vFishData = d;
	o.vFishInfo = vec4f( floor( r2.w ), fract( r2.w ), r0.w, 0.0 );
	o.vFishFlags = vec4f( 0.0 );
	let pattern = floor( r2.w );
	let env = ( u * u * 0.85 + 0.08 ) * ( smoothstep( 0.0, 0.25, u ) * 0.7 + 0.3 );
	let bend = r2.z * ( u * u );
	let eagle = pattern == ${fo(`eagleRay`)};
	let off = fishSwimOffset( r2.x, d, p, env, r2.y, bend, eagle );
	p += off;
	// the fish's own motion since the last frame (position change + swimming wave): motion vectors
	let delta = fishRotateQ( q, off - fishSwimOffset( r2.x - r3.w, d, v.position, env, r2.y, bend, eagle ) ) * r0.w + r3.xyz;
	v.useWorld = true;
	v.worldNormal = fishRotateQ( q, v.normal );
	v.worldPos = fishRotateQ( q, p * r0.w ) + r0.xyz;
	v.prevWorldPos = v.worldPos - delta;`}function vo(e,t){return`
	${go(e,t)}
	let d = v.aData;
	let pattern = floor( r2.x );
	var p = v.position;
	var n = v.normal;
	o.vFishLocal = p;
	o.vFishData = d;
	o.vFishInfo = vec4f( pattern, fract( r2.x ), r0.w, 0.0 );
	o.vFishFlags = r3;

	// lower jaw: rotates down about the hinge at the corner of the mouth
	let hinge = fishRow( pattern, 7 ).zw;
	let a = r2.w * fishJawOf( d );
	let ca = cos( a ); let sa = sin( a );
	let dy = p.y - hinge.y; let dz = p.z - hinge.x;
	p.y = hinge.y + dy * ca - dz * sa;
	p.z = hinge.x + dy * sa + dz * ca;
	let ny = n.y * ca - n.z * sa; let nz = n.y * sa + n.z * ca;
	n.y = ny;
	n.z = nz;

	// body bent along circular arcs about its middle: sideways (curl), then up / down (sag)
	let k1 = r2.y + select( -1e-4, 1e-4, r2.y >= 0.0 );
	let t1 = k1 * p.z;
	let c1 = cos( t1 ); let s1 = sin( t1 ); let h1 = sin( t1 * 0.5 );
	let x1 = h1 * h1 * 2.0 / k1 + p.x * c1;
	let z1 = s1 / k1 - p.x * s1;
	let nx1 = n.x * c1 + n.z * s1; let nz1 = n.z * c1 - n.x * s1;
	let k2 = r2.z + select( -1e-4, 1e-4, r2.z >= 0.0 );
	let t2 = k2 * z1;
	let c2 = cos( t2 ); let s2 = sin( t2 ); let h2 = sin( t2 * 0.5 );
	let y2 = h2 * h2 * 2.0 / k2 + p.y * c2;
	let z2 = s2 / k2 - p.y * s2;
	let ny2 = n.y * c2 + nz1 * s2; let nz2 = nz1 * c2 - n.y * s2;
	v.useWorld = true;
	v.worldNormal = fishRotateQ( q, vec3f( nx1, ny2, nz2 ) );
	v.worldPos = fishRotateQ( q, vec3f( x1, y2, z2 ) * r0.w ) + r0.xyz;
	v.prevWorldPos = v.worldPos;`}var yo=`
	if ( ! lodFadeVisible( in.pixel, in.vs.vFishFade.x, in.vs.vFishFade.y > 0.5 ) ) { discard; }`,bo=`
	let D = in.vs.vFishData; let Lp = in.vs.vFishLocal; let I = in.vs.vFishInfo;
	let pattern = floor( I.x + 0.5 );
	let part = fishPartOf( D );
	let scaleSize = fishRow( pattern, 4 ).w; let scaleVis = fishRow( pattern, 5 ).w;
	// scale rows: posterior margins are arcs, rows offset by half a scale
	let ss = max( scaleSize, 0.004 );
	// gentle waviness of the scale rows (in scale units: big scales stay in orderly rows)
	let warp = ( sin( Lp.z * 23.0 + D.z * 31.0 ) * 0.35 + sin( Lp.z * 41.0 - D.z * 17.0 ) * 0.25 ) * mix( 1.0, 0.3, smoothstep( 0.015, 0.045, scaleSize ) );
	let sa = ( 0.5 - Lp.z ) / ss + warp; let sb = D.z / ( ss * 0.8 ) + warp * 0.6;
	let rowI = floor( sb );
	let fb = fract( sb ) * 2.0 - 1.0;
	let sf = fract( sa + rowI * 0.5 + fb * fb * 0.32 );
	// pixel footprint (m) against the scale size (m): fade out sub-pixel detail
	let Pv = ( frame.view * vec4f( in.P, 1.0 ) ).xyz;
	let px = length( fwidth( Pv ) );
	let sfade = ( 1.0 - smoothstep( 0.25, 0.7, px / ( ss * I.z ) ) ) * select( 0.0, 1.0, scaleSize > 0.001 );

	// ---- relief
	var bumpH = 0.0;
	{
		let isBody = part == ${z(`BODY`)};
		let L = I.z;
		// scales: each rises toward its free posterior margin
		let sc = smoothstep( 0.0, 0.9, sf ) * ( 1.0 - smoothstep( 0.9, 1.0, sf ) ) * sfade * scaleVis;
		// gill cover: raised in front of its edge
		let eyeOp = fishRow( pattern, 6 );
		let h = D.w;
		let zE = fishOpercleEdge( eyeOp.w, h );
		let onOp = fishOpercleMask( h );
		let op = smoothstep( -0.004, 0.004, Lp.z - zE ) * onOp;
		let grainFade = 1.0 - smoothstep( 0.3, 0.8, px / ( 0.004 * I.z ) );
		let grain = ( fishVnoise( vec2f( Lp.z, D.z ) * 420.0 ) - 0.5 ) * 0.00022 * grainFade;
		let bodyH = sc * 0.0016 + op * 0.0025 + grain;
		// fin rays: ridges
		let isFin = part > 0.5 && part < 7.5;
		let rd = abs( fract( D.w + 0.5 ) - 0.5 );
		let ray = ( 1.0 - smoothstep( 0.0, 0.25, rd ) ) * 0.0004;
		bumpH = select( select( 0.0, ray, isFin ), bodyH, isBody ) * L;
	}
	let dhdx = dpdx( bumpH ); let dhdy = dpdy( bumpH );`;function xo(e,t){return`
	${bo}
	${t?yo:``}
	var rough = 0.4;
	var metal = 0.0;
	var transl = 0.0;
	var coat = 0.0;
	var spec = 0.5;
	let seed = I.y; let L = I.z;
	let pat = pattern;
	let P = part;
	let u = D.x; let h = D.w; let sd = D.z;
	let z = Lp.z; let y = Lp.y;
	let t = D.z; let w = D.w; // fins: along / across the rays
	let isBody = P == ${z(`BODY`)};
	let isFin = P > 0.5 && P < 7.5;
	let bodyK = select( 0.0, 1.0, isBody );
	let r0 = fishRow( pat, 0 ); let r1 = fishRow( pat, 1 ); let r2 = fishRow( pat, 2 ); let r3 = fishRow( pat, 3 );
	let r4 = fishRow( pat, 4 ); let r5 = fishRow( pat, 5 ); let r6 = fishRow( pat, 6 ); let r7 = fishRow( pat, 7 );
	let back = r0.xyz; let flank = r1.xyz; let belly = r2.xyz;
	let finC = r3.xyz; let edgeC = r4.xyz; let irisC = r5.xyz;
	let eye = r6; let lat = r7;
	let flags = in.vs.vFishFlags;
	let n1 = fishVnoise( vec2f( z, y ) * 38.0 + seed * 17.0 );
	let n2 = fishVnoise( vec2f( z, sd ) * 11.0 + seed * 5.0 );
	let fwW = fwidth( w ); let fwH = fwidth( h );

	// ---- counter-shading
	let tBack = smoothstep( 0.2, 0.75, h );
	let tBelly = 1.0 - smoothstep( -0.7, -0.1, h );
	var c = mix( mix( flank, back, tBack ), belly, tBelly );
	let silver = 1.0 - tBack * 0.75; // guanine reflection weight
	metal = r0.w * silver * bodyK;
	rough = r2.w;
	// scales: a thin shadow line under each free margin, the exposed field slightly brighter
	// toward the margin
	let scaleShade = smoothstep( 0.3, 0.9, sf ) * sfade * scaleVis;
	let pocket = smoothstep( 0.88, 0.97, sf ) * ( 1.0 - smoothstep( 0.97, 1.0, sf ) ) * sfade * scaleVis;
	let cellK = ( fishHash( vec2f( floor( sa + floor( sb ) * 0.5 ), floor( sb ) ) ) - 0.5 ) * 0.1 * sfade * scaleVis;
	// (on silvery skin the pocket is a thin line: the mirror-like scale reflects its own light)
	c *= mix( 1.0, 0.96 + scaleShade * 0.07 - pocket * mix( 0.14, 0.06, r0.w ) + cellK, bodyK );
	c *= mix( 1.0, n1 * 0.14 + 0.93, bodyK );
	c *= mix( 1.0, n2 * 0.2 + 0.9, bodyK );
	rough = mix( rough, rough * mix( 0.8, 1.25, n2 ), bodyK );

	// ---- fins: ray-striped membranes, darker and thinner toward the edge
	if ( isFin && P != ${z(`FINLET`)} ) {
		var fin = mix( finC, edgeC, smoothstep( 0.4, 1.0, t ) );
		let rd = abs( fract( w + 0.5 ) - 0.5 );
		let rayW = select( 0.06, 0.1, P == ${z(`DORSAL1`)} );
		let ray = ( 1.0 - smoothstep( rayW, fwW * 1.2 + rayW + 0.04, rd ) ) * ( 1.0 - smoothstep( 0.2, 0.6, fwW ) );
		fin *= mix( 0.9, 1.06, ray );
		// thicker and darker where the fin joins the body, thinnest at the edge
		fin *= smoothstep( 0.0, 0.15, t ) * 0.2 + 0.8;
		c = fin;
		transl = mix( 0.8, 0.55, ray ) * ( smoothstep( 0.0, 0.3, t ) * 0.4 + 0.6 );
		// paired fins: the fin colour, a little lighter toward the edge (thin membrane)
		let paired = P == ${z(`PECTORAL`)} || P == ${z(`PELVIC`)};
		c = select( c, c * mix( 0.85, 1.1, smoothstep( 0.2, 1.0, t ) ), paired );
		transl *= select( 1.0, 0.45, paired );
		rough = 0.4;
	}

	// ---- species markings (body; some on fins)
	if ( pat == ${fo(`silverside`)} ) {
		// silver lateral band with a dark upper edge; translucent green back
		let bandK = fishBand( h, 0.02, 0.1, fwH + 0.05 ) * bodyK;
		c = mix( c, vec3f( 0.78, 0.82, 0.84 ), bandK * 0.8 );
		c = mix( c, vec3f( 0.12, 0.2, 0.2 ), fishBand( h, 0.14, 0.015, fwH + 0.02 ) * bodyK * 0.6 );
		metal += bandK * 0.25;
	} else if ( pat == ${fo(`chromis`)} ) {
		// dark margins on the tail lobes, azure line from the snout through the eye
		let lobe = select( 0.0, smoothstep( 5.5, 7.5, abs( w - 8.0 ) ), P == ${z(`CAUDAL`)} );
		c = mix( c, vec3f( 0.01, 0.015, 0.03 ), lobe );
		let lineK = fishBand( y - ( z - eye.x ) * 0.35, eye.y + 0.015, 0.004, 0.003 ) * smoothstep( eye.x - 0.02, eye.x + 0.05, z ) * bodyK;
		c = mix( c, vec3f( 0.3, 0.6, 0.95 ), lineK * 0.7 );
	} else if ( pat == ${fo(`grunt`)} ) {
		// French grunt: yellow with oblique blue-silver stripes (straight above the lateral
		// line); bluestriped grunt: straight blue stripes. Red mouth.
		let blue = fract( seed * 3.7 ) < 0.4;
		let above = smoothstep( 0.35, 0.45, h );
		let slope = select( mix( 0.45, 0.0, above ), 0.0, blue );
		let sv = sin( ( y - z * slope ) * select( 150.0, 190.0, blue ) );
		let stripe = smoothstep( 0.45, 0.8, sv ) * bodyK * ( 1.0 - tBelly * 0.7 );
		let lineC = select( vec3f( 0.52, 0.6, 0.7 ), vec3f( 0.12, 0.26, 0.55 ), blue );
		c = mix( c, lineC, stripe * select( 0.7, 0.9, blue ) );
	} else if ( pat == ${fo(`yellowtail`)} ) {
		// yellow stripe from the snout widening into the yellow tail; yellow spots on the back
		let wS = mix( 0.006, 0.035, smoothstep( 0.1, -0.25, z ) );
		let stripe = fishBand( y - 0.004, 0.0, wS, 0.004 ) * bodyK;
		let qq = vec2f( z, y ) * 70.0;
		let cell = floor( qq );
		let j = ( vec2f( fishHash( cell + 3.1 ), fishHash( cell + 7.7 ) ) - 0.5 ) * 0.5;
		let rr = fishHash( cell + 1.3 ) * 0.14 + 0.1;
		let spots = ( 1.0 - smoothstep( rr, rr + 0.12, length( fract( qq ) - 0.5 - j ) ) ) * step( 0.4, fishHash( cell + seed ) ) * tBack * bodyK;
		c = mix( c, vec3f( 0.85, 0.62, 0.05 ), max( stripe, spots * 0.8 ) );
		c = mix( c, vec3f( 0.86, 0.66, 0.06 ), select( 0.0, 1.0, P == ${z(`CAUDAL`)} ) );
	} else if ( pat == ${fo(`tang`)} ) {
		// fine dark wavy lines, pale scalpel at the tail base
		let lines = smoothstep( 0.75, 0.95, sin( y * 170.0 + z * 30.0 + n1 * 3.0 ) ) * 0.3 * bodyK;
		c *= 1.0 - lines;
		let spine = ( 1.0 - smoothstep( 0.01, 0.02, length( vec2f( z + 0.27, y * 1.5 ) ) ) ) * bodyK;
		c = mix( c, vec3f( 0.85, 0.8, 0.55 ), spine );
		c = mix( c, edgeC, select( 0.0, smoothstep( 0.8, 1.0, t ), isFin ) );
	} else if ( pat == ${fo(`sergeant`)} ) {
		// five black bars from behind the head to the tail stalk (a faint sixth on the peduncle), a dark
		// spot at the base of the pectoral fin
		let barsP = smoothstep( 0.45, 0.7, sin( ( z - 0.215 ) * 52.0 + 1.57 ) ) * smoothstep( -0.29, -0.24, z ) * ( 1.0 - smoothstep( 0.225, 0.26, z ) );
		let sixth = fishBand( z, -0.33, 0.012, 0.01 ) * 0.4;
		let bars = max( barsP, sixth ) * ( 1.0 - tBelly * 0.8 );
		c = mix( c, vec3f( 0.02, 0.02, 0.03 ), bars * select( select( 0.0, 0.4, isFin ), 0.92, isBody ) );
		let pecSpot = ( 1.0 - smoothstep( 0.012, 0.02, length( vec2f( z - eye.w + 0.03, y + 0.005 ) ) ) ) * bodyK;
		c = mix( c, vec3f( 0.03, 0.035, 0.05 ), pecSpot * 0.8 );
	} else if ( pat == ${fo(`wrasse`)} ) {
		// bluehead wrasse: yellow initial phase with a dark midlateral stripe; blue-headed males
		let male = fract( seed * 7.1 ) < 0.15;
		let stripe = fishBand( h, 0.05, 0.1, fwH + 0.04 ) * bodyK * smoothstep( 0.25, 0.1, z );
		let female = mix( c, vec3f( 0.04, 0.04, 0.03 ), stripe * 0.9 );
		let head = smoothstep( 0.12, 0.17, z );
		let collar = fishBand( z, 0.13, 0.012, 0.006 );
		let maleC = mix( mix( vec3f( 0.1, 0.42, 0.28 ), vec3f( 0.05, 0.14, 0.62 ), head ), vec3f( 0.02, 0.02, 0.02 ), collar * bodyK );
		c = select( female, maleC, male );
	} else if ( pat == ${fo(`parrot`)} ) {
		// stoplight (terminal phase: green, pink / orange marks, yellow spot on the gill cover)
		// or queen parrotfish (blue-green, orange-pink marks around the mouth)
		let queen = fract( seed * 4.3 ) < 0.4;
		let base = select( vec3f( 0.1, 0.42, 0.26 ), vec3f( 0.06, 0.34, 0.42 ), queen );
		c = mix( c, base * mix( 0.8, 1.1, scaleShade ), bodyK * 0.75 );
		let mark = fishBand( y - ( z - 0.3 ) * 0.4, -0.03, 0.008, 0.008 ) * smoothstep( 0.18, 0.35, z ) * bodyK;
		c = mix( c, select( vec3f( 0.85, 0.45, 0.32 ), vec3f( 0.75, 0.42, 0.28 ), queen ), mark );
		let spot = ( 1.0 - smoothstep( 0.01, 0.02, length( vec2f( z - eye.w - 0.02, y - 0.05 ) ) ) ) * bodyK;
		c = mix( c, vec3f( 0.88, 0.72, 0.12 ), spot * select( 1.0, 0.0, queen ) );
	} else if ( pat == ${fo(`angel`)} ) {
		// French angelfish: black, yellow rims on the scales, yellow face and eye ring
		let rims = smoothstep( 0.72, 0.95, sf ) * max( sfade, 0.35 ) * bodyK;
		c = mix( c, vec3f( 0.62, 0.48, 0.06 ), rims * 0.6 );
		let face = smoothstep( 0.4, 0.43, z ) * bodyK;
		c = mix( c, vec3f( 0.55, 0.45, 0.2 ), face * 0.6 );
		let er0 = length( vec2f( z - eye.x, y - eye.y ) ) / eye.z;
		let ringA = smoothstep( 1.05, 1.2, er0 ) * ( 1.0 - smoothstep( 1.45, 1.65, er0 ) ) * bodyK;
		c = mix( c, vec3f( 0.7, 0.52, 0.06 ), ringA * 0.85 );
	} else if ( pat == ${fo(`barracuda`)} ) {
		// dark oblique bars on the upper flank, black blotches on the lower rear flank
		let bars = smoothstep( 0.35, 0.8, sin( z * 58.0 + h * 1.5 + n1 ) ) * smoothstep( 0.2, 0.55, h ) * bodyK;
		c *= 1.0 - bars * 0.45;
		let bl = smoothstep( 0.6, 0.78, n2 ) * smoothstep( 0.1, -0.25, z ) * ( 1.0 - smoothstep( -0.3, 0.2, h ) ) * bodyK;
		c = mix( c, vec3f( 0.03, 0.03, 0.035 ), bl * 0.9 );
		c = mix( c, vec3f( 0.75, 0.78, 0.8 ), select( 0.0, smoothstep( 0.85, 1.0, t ) * smoothstep( 5.0, 7.0, abs( w - 8.0 ) ), P == ${z(`CAUDAL`)} ) );
	} else if ( pat == ${fo(`redSnapper`)} ) {
		// rose red back fading to a silvery pink belly; rows of scales show as fine oblique lines
		let rows = smoothstep( 0.6, 0.95, sin( y * 210.0 + z * 120.0 ) ) * max( sfade, 0.3 ) * bodyK * 0.15;
		c *= 1.0 - rows;
	} else if ( pat == ${fo(`grouper`)} ) {
		// Nassau grouper: dark brown bars, a band from the snout through the eye, a black saddle
		// on the tail stalk, dark spots around the eye
		let zz = 0.5 - z;
		let wob = ( n2 - 0.5 ) * 0.03;
		let bars = smoothstep( 0.2, 0.6, sin( ( zz + wob ) * 34.0 - 1.2 ) ) * smoothstep( 0.3, 0.38, zz ) * smoothstep( 0.86, 0.78, zz ) * ( 1.0 - tBelly * 0.85 );
		let stripe = fishBand( y - eye.y - ( z - eye.x ) * 0.25, 0.0, 0.008, 0.006 ) * smoothstep( eye.x - 0.08, eye.x, z ) * smoothstep( 0.5, 0.45, z );
		let saddle = smoothstep( 0.4, 0.7, h ) * fishBand( zz, 0.8, 0.025, 0.01 );
		let spots = smoothstep( 0.72, 0.85, fishVnoise( vec2f( z, y ) * 160.0 + seed * 3.0 ) ) * smoothstep( eye.x - 0.12, eye.x, z );
		let dark = max( max( bars * 0.85, stripe * 0.85 ), max( saddle, spots * 0.7 ) ) * bodyK;
		c = mix( c, vec3f( 0.13, 0.085, 0.05 ), dark );
		let pale = smoothstep( 0.86, 0.93, fishVnoise( vec2f( z, y ) * 150.0 + 9.0 ) ) * bodyK * 0.2;
		c = mix( c, vec3f( 0.85, 0.8, 0.72 ), pale );
	} else if ( pat == ${fo(`tuna`)} ) {
		// blackfin tuna: sharp dark back, bronze band, pale bars on the belly, dusky yellow finlets
		let bronze = fishBand( h, 0.28, 0.05, fwH + 0.06 ) * smoothstep( 0.3, 0.2, z ) * bodyK;
		c = mix( c, vec3f( 0.42, 0.34, 0.14 ), bronze * 0.6 );
		c = mix( c, back, smoothstep( 0.28, 0.4, h ) * bodyK );
		let bars = smoothstep( 0.6, 0.9, sin( z * 95.0 ) ) * smoothstep( 0.0, -0.3, h ) * smoothstep( 0.2, 0.1, z ) * bodyK;
		c = mix( c, vec3f( 0.85, 0.88, 0.9 ), bars * 0.35 );
		c = mix( c, vec3f( 0.55, 0.48, 0.16 ), select( 0.0, 0.85, P == ${z(`FINLET`)} ) );
	} else if ( pat == ${fo(`mahi`)} ) {
		// mahi-mahi: blue-green back, golden flanks with scattered blue spots
		let cell = floor( vec2f( z, y ) * 55.0 );
		let jit = vec2f( fishHash( cell + 3.1 ), fishHash( cell + 7.7 ) ) - 0.5;
		let fc = fract( vec2f( z, y ) * 55.0 ) - 0.5 - jit * 0.55;
		let rs = mix( 0.1, 0.24, fishHash( cell + 1.3 ) );
		let spots = ( 1.0 - smoothstep( rs, rs + 0.1, length( fc * vec2f( 1.0, 1.25 ) ) ) ) * step( 0.45, fishHash( cell + seed * 7.0 ) ) * bodyK * ( 1.0 - tBelly );
		c = mix( c, vec3f( 0.08, 0.22, 0.5 ), spots * 0.75 );
		c = mix( c, vec3f( 0.2, 0.5, 0.3 ), smoothstep( 0.0, 0.5, h ) * bodyK * 0.35 );
	} else if ( pat == ${fo(`mullet`)} ) {
		// faint dark stripes along the scale rows of the upper flank
		let lines = smoothstep( 0.7, 0.95, sin( sd * 280.0 ) ) * smoothstep( -0.1, 0.3, h ) * bodyK * 0.25;
		c *= 1.0 - lines;
	} else if ( pat == ${fo(`needlefish`)} ) {
		// dark blue lateral stripe, dark beak
		let stripe = fishBand( h, 0.0, 0.06, fwH + 0.05 ) * bodyK;
		c = mix( c, vec3f( 0.12, 0.25, 0.45 ), stripe * 0.6 );
		c = mix( c, vec3f( 0.12, 0.16, 0.16 ), smoothstep( 0.32, 0.36, z ) * bodyK * 0.7 );
	} else if ( pat == ${fo(`jack`)} ) {
		// bar jack: black stripe along the base of the dorsal fin into the lower tail lobe,
		// electric blue below it
		let top = fishBand( h, 0.82, 0.06, fwH + 0.05 ) * smoothstep( 0.2, 0.05, z ) * bodyK;
		let blue = fishBand( h, 0.68, 0.05, fwH + 0.05 ) * smoothstep( 0.2, 0.05, z ) * bodyK;
		c = mix( c, vec3f( 0.15, 0.45, 0.9 ), blue * 0.5 );
		c = mix( c, vec3f( 0.02, 0.03, 0.05 ), top * 0.85 );
		let lobe = select( 0.0, smoothstep( 7.5, 5.5, w ) * smoothstep( 0.1, 0.3, t ), P == ${z(`CAUDAL`)} );
		c = mix( c, vec3f( 0.02, 0.03, 0.05 ), lobe * 0.8 );
	} else if ( pat == ${fo(`tarpon`)} ) {
		// huge scales with dark edges
		let rims = smoothstep( 0.8, 0.97, sf ) * sfade * bodyK;
		c *= 1.0 - rims * 0.35;
	}

	// ---- lateral line (a row of pores along a dark line)
	let hl = lat.x + lat.y * ( 1.0 - smoothstep( 0.12, 0.55, u ) );
	let lineK = fishBand( h, hl, fwH * 0.5 + 0.012, fwH + 0.008 ) * bodyK * smoothstep( 0.18, 0.25, u ) * smoothstep( 0.9, 0.8, u );
	c *= 1.0 - lineK * 0.3;

	// ---- gill cover edge and the preopercle (dark creases); gills show red on dead fish
	let zE = fishOpercleEdge( eye.w, h );
	let dOp = z - zE;
	let onOp = fishOpercleMask( h ) * bodyK;
	let crease = ( 1.0 - smoothstep( 0.0015, 0.004, abs( dOp ) ) ) * onOp;
	c *= 1.0 - crease * 0.45;
	let pre = ( 1.0 - smoothstep( 0.001, 0.003, abs( dOp - 0.04 ) ) ) * onOp * smoothstep( 0.6, 0.2, h );
	c *= 1.0 - pre * 0.2;
	let gill = smoothstep( 0.0, -0.0015, dOp ) * smoothstep( -0.007, -0.003, dOp ) * onOp * smoothstep( 0.0, -0.5, h ) * flags.w;
	c = mix( c, vec3f( 0.3, 0.03, 0.035 ), gill * 0.8 );

	// ---- lips (the mouth line from the snout to the corner), the edge of the upper jaw bone
	// and the nostrils
	let hz = lat.z; let hy = lat.w; let tipY = r3.w;
	let mt = clamp( ( z - hz ) / ( 0.5 - hz ), 0.0, 1.0 );
	let yLip = mix( hy, tipY, mt );
	let lips = ( 1.0 - smoothstep( 0.0015, 0.0035, abs( y - yLip ) ) ) * step( hz - 0.004, z ) * bodyK;
	c *= 1.0 - lips * 0.55;
	let maxZ = hz + 0.006 - ( y - hy ) * 0.35;
	let maxilla = ( 1.0 - smoothstep( 0.001, 0.0025, abs( z - maxZ ) ) ) * smoothstep( hy - 0.002, hy + 0.002, y ) * smoothstep( hy + 0.04, hy + 0.025, y ) * bodyK;
	c *= 1.0 - maxilla * 0.3;
	let nostril = ( 1.0 - smoothstep( 0.1, 0.2, length( vec2f( z - eye.x - eye.z * 1.7, y - eye.y - eye.z * 0.25 ) ) / eye.z ) ) * bodyK;
	c *= 1.0 - nostril * 0.6;

	// ---- painted eye (under the dome where there is one)
	let er = length( vec2f( z - eye.x, y - eye.y ) ) / eye.z;
	let painted = ( 1.0 - smoothstep( 0.95, 1.1, er ) ) * bodyK;
	c = mix( c, fishEyeCol( er, atan2( y - eye.y, z - eye.x ), irisC, flags.x ), painted );
	metal *= 1.0 - painted;

	// ---- eye dome: pupil, iris, glossy cornea
	if ( P == ${z(`EYE`)} ) {
		let r = length( vec2f( t, w ) );
		c = fishEyeCol( r, atan2( w, t ), irisC, flags.x );
		c = mix( c, flank * 0.6, smoothstep( 0.93, 1.0, r ) );
		rough = mix( 0.04, 0.3, flags.x );
		spec = 1.0;
		metal = 0.0;
	} else if ( P == ${z(`MOUTH`)} ) {
		// inside of the mouth: pale pink lips to a dark throat (grunts are red inside)
		let lip = select( vec3f( 0.5, 0.3, 0.3 ), vec3f( 0.6, 0.08, 0.06 ), pat == ${fo(`grunt`)} );
		c = mix( lip, vec3f( 0.03, 0.012, 0.012 ), smoothstep( 0.05, 0.85, t ) );
		metal = 0.0;
		rough = 0.35;
	} else if ( P == ${z(`FLESH`)} ) {
		// cut face: muscle rings around the backbone, bone and blood at the centre
		let r = length( vec2f( t, w * 1.2 ) );
		let dark = select( 0.0, 1.0, pat == ${fo(`tuna`)} );
		let meat = mix( vec3f( 0.62, 0.36, 0.32 ), vec3f( 0.3, 0.035, 0.035 ), dark );
		let rings = smoothstep( 0.6, 0.95, sin( r * 520.0 + atan2( w, abs( t ) ) * 2.0 ) ) * 0.12;
		var m = meat * ( 1.0 - rings );
		let bone = 1.0 - smoothstep( 0.006, 0.009, length( vec2f( t, w - 0.004 ) ) );
		m = mix( m, vec3f( 0.75, 0.68, 0.58 ), bone );
		m = mix( m, vec3f( 0.3, 0.02, 0.02 ), ( 1.0 - smoothstep( 0.01, 0.03, r ) ) * 0.5 * ( 1.0 - bone ) );
		// skin rim
		c = m;
		metal = 0.0;
		rough = 0.3;
		transl = 0.3;
	} else if ( P == ${z(`FILLET`)} ) {
		// salted, sun dried flesh: pale and translucent at the thin edges, muscle chevrons,
		// salt crystals
		let ax = abs( t );
		let chev = smoothstep( 0.55, 0.9, sin( ( w + ax * 0.35 ) * 160.0 ) ) * 0.1;
		var m = mix( vec3f( 0.36, 0.26, 0.13 ), vec3f( 0.52, 0.42, 0.26 ), smoothstep( 0.35, 1.0, ax ) ) * ( 1.0 - chev );
		let salt = step( 0.94, fishHash( floor( vec2f( t, w ) * 900.0 ) ) );
		m = mix( m, vec3f( 0.8, 0.8, 0.78 ), salt * 0.6 );
		m *= mix( 0.9, 1.05, n1 );
		c = m;
		metal = 0.0;
		rough = 0.6;
		transl = mix( 0.25, 0.8, smoothstep( 0.5, 1.0, ax ) );
	} else if ( P == ${z(`ICE`)} ) {
		// glassy crushed ice: dim albedo (light passes into it), sharp glints
		c = vec3f( 0.3, 0.4, 0.46 ) * mix( 0.8, 1.15, fract( t * 7.3 ) );
		rough = mix( 0.04, 0.2, fract( w * 5.1 ) );
		metal = 0.0;
		transl = 0.9;
		spec = 1.0;
	} else if ( P == ${z(`LEAF`)} ) {
		// banana leaf: glossy green, pale midrib, fine parallel veins
		let ax = abs( t );
		let veins = smoothstep( 0.6, 0.95, sin( w * 420.0 + ax * 60.0 ) ) * 0.12;
		var lc = mix( vec3f( 0.025, 0.08, 0.015 ), vec3f( 0.05, 0.13, 0.025 ), n2 ) * ( 1.0 - veins );
		lc = mix( lc, vec3f( 0.25, 0.3, 0.1 ), 1.0 - smoothstep( 0.015, 0.03, ax ) );
		lc = mix( lc, vec3f( 0.25, 0.22, 0.08 ), smoothstep( 0.9, 1.0, ax ) * 0.6 );
		c = lc;
		metal = 0.0;
		rough = 0.28;
		transl = 0.25;
	} else if ( P == ${z(`DISC`)} || P == ${z(`WHIP`)} ) {
		// rays: sandy, finely mottled back (stingray) or black with white rings (eagle ray);
		// white belly
		let top = w > 0.0;
		let eagleK = select( 0.0, 1.0, pat == ${fo(`eagleRay`)} );
		let qq = vec2f( Lp.x, Lp.z ) * 20.0;
		let cell = floor( qq );
		let jit = ( vec2f( fishHash( cell + 1.7 ), fishHash( cell + 5.3 ) ) - 0.5 ) * 0.4;
		let rad = fishHash( cell + 9.1 ) * 0.14 + 0.12;
		let ring = abs( length( fract( qq ) - 0.5 - jit ) - rad );
		let spots = ( 1.0 - smoothstep( 0.035, 0.075, ring ) ) * step( 0.45, fishHash( cell ) );
		let mottle = fishVnoise( vec2f( Lp.x, Lp.z ) * 60.0 ) * 0.25 + n2 * 0.2 + 0.7;
		var dorsal = mix( back * mottle, mix( back, vec3f( 0.75, 0.78, 0.8 ), spots * 0.85 ), eagleK );
		dorsal = mix( dorsal, edgeC, smoothstep( 0.8, 1.0, t ) * 0.4 * ( 1.0 - eagleK ) );
		c = select( belly, dorsal, top );
		c = select( c, finC, P == ${z(`WHIP`)} );
		metal = 0.0;
		rough = r2.w;
	} else if ( P == ${z(`CARAPACE`)} ) {
		// green turtle shell: scutes (vertebral row, costals, marginals) with dark seams and
		// radiating olive / brown / amber streaks
		let X = t; let Y = w;
		let ax = abs( X );
		let rr = length( vec2f( X, Y ) );
		let vert = ax < 0.3;
		let ySeams = select( vec4f( -0.42, -0.02, 0.36, 2.0 ), vec4f( -0.58, -0.22, 0.14, 0.5 ), vert );
		let yc = Y + ax * ax * 0.25;
		let dY = min( min( abs( yc - ySeams.x ), abs( yc - ySeams.y ) ), min( abs( yc - ySeams.z ), abs( yc - ySeams.w ) ) );
		let dX = abs( ax - 0.3 );
		let marg = rr > 0.84;
		let angle = atan2( Y, X );
		let dM = min( abs( rr - 0.84 ), abs( fract( angle * ${uo(12/Math.PI)} ) - 0.5 ) * 0.25 );
		let seam = min( select( min( dY, dX ), dM, marg ), abs( rr - 0.84 ) );
		let streak = sin( atan2( yc - ( floor( yc * 2.8 ) + 0.5 ) / 2.8, X - sign( X ) * 0.55 ) * 11.0 + n2 * 6.0 ) * 0.5 + 0.5;
		let blotch = smoothstep( 0.45, 0.8, fishVnoise( vec2f( X, Y ) * 9.0 ) );
		var shell = mix( back, flank, streak * 0.55 + blotch * 0.45 );
		shell = mix( shell, vec3f( 0.2, 0.14, 0.06 ), smoothstep( 0.6, 0.9, n1 ) * 0.4 );
		shell *= mix( 0.45, 1.0, smoothstep( 0.003, 0.012, seam ) );
		c = shell;
		metal = 0.0;
		rough = 0.35;
	} else if ( P == ${z(`SKIN`)} || P == ${z(`FLIPPER`)} ) {
		// scaly grey-brown skin with pale scale margins; pale yellow plastron
		let qq = vec2f( Lp.x + Lp.y, Lp.z ) * 55.0;
		let rowS = floor( qq.y );
		let q2 = qq + vec2f( rowS * 0.5, 0.0 );
		let ff = fract( q2 ) - 0.5;
		let scale = smoothstep( 0.32, 0.47, max( abs( ff.x ), abs( ff.y ) ) );
		let tone = fishHash( floor( q2 ) ) * 0.35 + 0.8;
		let skin = mix( finC * tone, edgeC, scale * 0.45 );
		c = select( skin, belly * mix( 0.85, 1.05, n1 ), w > 1.5 && P == ${z(`SKIN`)} );
		metal = 0.0;
		rough = 0.5;
	} else if ( P == ${z(`SHELL`)} ) {
		// spiny lobster: red-brown carapace with cream spots, banded legs
		let sp = vec2f( t, w ) * 12.0;
		let spots = ( 1.0 - smoothstep( 0.18, 0.3, length( fract( sp ) - 0.5 ) ) ) * step( 0.6, fishHash( floor( sp ) ) );
		var sh = mix( vec3f( 0.16, 0.045, 0.03 ), vec3f( 0.32, 0.1, 0.04 ), n1 );
		sh = mix( sh, vec3f( 0.7, 0.55, 0.22 ), spots * 0.85 );
		c = sh;
		metal = 0.0;
		rough = 0.35;
	}
${e?`
	// ---- props: dull, drying skin; wet sheen; salted skin
	c = mix( c, vec3f( luminance( c ) ), flags.z * 0.55 * bodyK );
	c *= mix( 1.0, 0.85, flags.z * bodyK );
	metal *= 1.0 - flags.z;
	rough = mix( rough, rough * 0.55, flags.y );
	coat = flags.y * select( select( 0.0, 0.25, isFin ), 0.6, isBody );
`:``}
	// iridescent sheen on silvery skin at grazing angles
	let cosV = abs( dot( in.N, in.V ) );
	let irid = r1.w * bodyK * silver * ( 1.0 - cosV );
	let hueA = vec3f( 0.55, 0.95, 0.8 ); let hueB = vec3f( 0.95, 0.6, 1.0 );
	c = mix( c, c * mix( hueA, hueB, cosV ) * 1.25, irid * 0.6 );

	s.albedo = c;
	s.roughness = rough;
	s.metalness = metal;
	// The reference (three r186) reads specularIntensityNode (the 'fishSpec' var) before the colour
	// function assigns it, so the var reads its zero default there: the fish have no dielectric
	// specular in the reference (only metal / grazing reflections; verified headless against the
	// original: with a constant 0.5 it gains exactly the port's highlights). FISH_SPECULAR selects: 'reference' (look of the three.js app) or 'intended' (0.5,
	// 1.0 on eyes and ice, as the code was written).
	s.specularIntensity = spec;
	s.normal = perturbNormalByHeight( in.P, in.N, dhdx, dhdy, 1.0 );
	// translucencyNode: lightColor * albedo * transl * 0.5 (the engine multiplies by the light)
	s.translucency = c * ( transl * 0.5 );
${e?`	s.clearcoat = coat;
	s.clearcoatRoughness = 0.2;
`:``}`}var So=`
	{
		let Dm = in.vs.vFishData;
		let partM = fishPartOf( Dm );
		let finM = partM > 0.5 && partM < 6.5;
		let rayM = 1.0 - smoothstep( 0.07, 0.14, abs( fract( Dm.w + 0.5 ) - 0.5 ) );
		let alphaM = select( 1.0, max( mix( 0.9, 0.55, smoothstep( 0.25, 1.0, Dm.z ) ), rayM ), finM );
		let dither = interleavedGradientNoise( in.pixel + fract( frame.time * 7.3 ) * 97.0 );
		if ( ! ( dither < alphaM ) ) { discard; }
	}`;function Co(e,t,n){return new _i({name:t,roughness:.4,metalness:0,modules:[mo(),e.module],attributes:{aData:`vec4f`,aKind:`f32`},varyings:ho,...n})}function wo(e,{fade:t=!1}={}){return Co(e,t?`FishFade`:`Fish`,{vertex:_o(e,t),surface:xo(!1,t)})}function To(e,{fade:t=!1}={}){return Co(e,t?`FishPropsFade`:`FishProps`,{vertex:vo(e,t),surface:So+xo(!0,t),shadow:So+`
	return true;`,defines:{CLEARCOAT:1}})}var Eo=90,Do=22,Oo=new j,ko=new k,Ao=new D,jo=new k,Mo=new He,No=new Fe;function Po(e,t,n){let r=new N;return r.setAttribute(`position`,new M(e,3)),r.setAttribute(`aData`,new M(t,4)),r.setIndex(n),r.computeVertexNormals(),r.computeBoundingSphere(),r}function Fo(e){let t=e>>>0;return()=>{t=t+1831565813>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Io(e){let t=[],n=[],r=[],i=Fo(17),a=(e,r,i,a,o)=>(t.push(e,r,i),n.push(0,R.ICE,a,o),t.length/3-1),o=e?3:6,s=e?12:24,c=(e,t)=>.16*(1-e*e)+.025*Math.sin(t*5+e*7)*e+.02,l=a(0,c(0,0),0,.5,.5),u=[];for(let e=1;e<=o;e++){let t=e/o,n=[];for(let e=0;e<s;e++){let r=e/s*Math.PI*2;n.push(a(Math.cos(r)*t,c(t,r),Math.sin(r)*t,i(),i()))}u.push(n)}let d=[];for(let e=0;e<s;e++){let t=e/s*Math.PI*2;d.push(a(Math.cos(t)*.8,-.35,Math.sin(t)*.8,i(),i()))}u.push(d);for(let e=0;e<s;e++)r.push(l,u[0][(e+1)%s],u[0][e]);for(let e=0;e<o;e++)for(let t=0;t<s;t++){let n=u[e][t],i=u[e][(t+1)%s],a=u[e+1][(t+1)%s],o=u[e+1][t];r.push(n,i,o,i,a,o)}let f=e?50:170;for(let e=0;e<f;e++){let e=Math.sqrt(i())*.92,t=i()*Math.PI*2,n=Math.cos(t)*e,o=Math.sin(t)*e,s=c(e,t),l=.06+i()*.09,u=new D().setFromEuler(new he(i()*6,i()*6,i()*6)),d=[[1,.2,.1],[-.6,.9,.2],[-.5,-.4,.9],[.1,-.6,-.9],[.3,.8,-.5]].map(e=>new k(e[0]*(.7+i()*.6),e[1]*(.7+i()*.6),e[2]*(.7+i()*.6)).multiplyScalar(l).applyQuaternion(u)),f=[[0,1,2],[0,2,3],[0,3,4],[0,4,1],[1,4,3],[1,3,2]],p=i(),m=i();for(let e of f){let t=d[e[0]],i=d[e[1]],c=d[e[2]],l=new k().subVectors(i,t).cross(new k().subVectors(c,t)),u=new k().add(t).add(i).add(c),f=l.dot(u)<0,h=[t,i,c].map(e=>a(n+e.x,s+e.y*.8,o+e.z,p,m));f?r.push(h[0],h[2],h[1]):r.push(h[0],h[1],h[2])}}return Po(t,n,r)}function Lo(e){let t=[],n=[],r=[],i=e?8:20,a=e?3:7,o=Fo(5),s=[];for(let e=0;e<6;e++)s.push([.3+o()*.6,o()<.5?-1:1]);for(let e of[!1,!0]){let o=t.length/3;for(let e=0;e<=i;e++){let r=e/i,o=.19*Math.sin(Math.PI*Math.min(1,.08+r*.95))+.012;for(let e=-a;e<=a;e++){let i=e/a,c=i*o;for(let[e,t]of s)Math.sign(i)===t&&Math.abs(i)>.45&&r>e&&(c+=t*.01*Math.abs(i));let l=Math.abs(i)*o*.25,u=i*i*.04*(1-r);t.push(c,l+u+.01*Math.sin(r*9)*i,r),n.push(r,R.LEAF,i,r)}}let c=2*a+1;for(let t=0;t<i;t++)for(let n=0;n<2*a;n++){let i=o+t*c+n,a=i+1,s=i+c+1,l=i+c;e?r.push(i,a,l,a,s,l):r.push(i,l,a,a,l,s)}}return Po(t,n,r)}function Ro(e){let t=[],n=[],r=[],i=(e,r,i,a,o)=>(t.push(e,r,i),n.push(.5-i,R.SHELL,a,o),t.length/3-1),a=e?6:12,o=(e,t)=>{let n=[];for(let[r,o,s]of e){let e=[];for(let n=0;n<=a;n++){let c=Math.PI*n/a,l=Math.cos(c)*o,u=Math.sin(c)*s;e.push(i(l,u*(u<0?t:1),r,l*3,r*3))}n.push(e)}for(let e=0;e<n.length-1;e++)for(let t=0;t<a;t++){let i=n[e][t],a=n[e][t+1],o=n[e+1][t+1],s=n[e+1][t];r.push(i,s,a,a,s,o)}for(let e=0;e<n.length-1;e++){let t=n[e][0],i=n[e][a],o=n[e+1][a],s=n[e+1][0];r.push(t,i,s,i,o,s)}};o([[.5,.03,.03],[.47,.09,.075],[.4,.125,.105],[.28,.135,.115],[.15,.125,.11],[.1,.115,.1]],.25);for(let e of[1,-1]){let t=i(e*.035,.07,.47,.5,.5),n=i(e*.075,.06,.46,.5,.5),a=i(e*.05,.03,.47,.5,.5),o=i(e*.075,.1,.55,.5,.5);r.push(t,n,o,n,a,o,a,t,o),e<0&&r.splice(r.length-9,9,t,o,n,n,o,a,a,o,t)}let s=[];for(let e=0;e<6;e++){let t=.1-e*.075,n=.115-e*.009,r=-e*e*.002;s.push([t,n,n*.8,r])}for(let[e,n,r,i]of s){let a=t.length/3;o([[e+.005,n*.95,r*.95],[e-.02,n,r],[e-.08,n*.96,r*.92]],.3);for(let e=a;e<t.length/3;e++)t[e*3+1]+=i}for(let e=-2;e<=2;e++){let t=e*.32,n=-.36,a=.13-Math.abs(e)*.012,o=i(0,-.05,n,0,0),s=i(Math.sin(t-.13)*a,-.060000000000000005,n-Math.cos(t-.13)*a,1,0),c=i(Math.sin(t+.13)*a,-.060000000000000005,n-Math.cos(t+.13)*a,1,1);r.push(o,c,s,o,s,c)}let c=(t,n,a,o)=>{let s=[],c=e?3:5;for(let e=0;e<t.length;e++){let r=t[e],l=t[Math.min(e+1,t.length-1)],u=t[Math.max(e-1,0)],d=new k(l[0]-u[0],l[1]-u[1],l[2]-u[2]).normalize(),f=new k(0,1,0).cross(d).normalize();f.lengthSq()<1e-6&&f.set(1,0,0);let p=new k().crossVectors(d,f),m=n+(a-n)*e/(t.length-1),h=[];for(let n=0;n<c;n++){let a=n/c*Math.PI*2;h.push(i(r[0]+(f.x*Math.cos(a)+p.x*Math.sin(a))*m,r[1]+(f.y*Math.cos(a)+p.y*Math.sin(a))*m,r[2]+(f.z*Math.cos(a)+p.z*Math.sin(a))*m,o,e/t.length))}s.push(h)}for(let e=0;e<s.length-1;e++)for(let t=0;t<c;t++){let n=s[e][t],i=s[e][(t+1)%c],a=s[e+1][(t+1)%c],o=s[e+1][t];r.push(n,i,o,i,a,o)}};for(let t of[1,-1]){let n=[];for(let r=0;r<=(e?5:10);r++){let i=r/(e?5:10);n.push([t*(.05+Math.sin(i*2.2)*.28),.05+i*.06-i*i*.1,.48+Math.sin(i*2.6)*.25-i*i*.75])}c(n,.042,.005,2);for(let e=0;e<5;e++){let n=.36-e*.055;c([[t*.09,-.01,n],[t*.19,.025,n-.01],[t*.26,-.01,n-.04],[t*.29,-.07,n-.07]],.013,.005,3)}c([[t*.03,.05,.47],[t*.05,.08,.5]],.012,.01,4)}return Po(t,n,r)}function zo(e,t,n,r,i,a){let o=r+(r>=0?1e-4:-1e-4),s=o*n,c=Math.sin(s*.5),l=2*c*c/o+e*Math.cos(s),u=Math.sin(s)/o-e*Math.sin(s),d=i+(i>=0?1e-4:-1e-4),f=d*u,p=Math.sin(f*.5);return a.set(l,2*p*p/d+t*Math.cos(f),Math.sin(f)/d-t*Math.sin(f))}var Bo={side:new j().makeBasis(new k(0,1,0),new k(0,0,1),new k(1,0,0)),sideFlip:new j().makeBasis(new k(0,-1,0),new k(0,0,-1),new k(1,0,0)),tail:new j().makeBasis(new k(0,0,1),new k(-1,0,0),new k(0,-1,0)),tailFlat:new j().makeBasis(new k(1,0,0),new k(0,0,1),new k(0,-1,0)),gill:new j().makeBasis(new k(0,0,1),new k(1,0,0),new k(0,1,0)),flat:new j().makeBasis(new k(0,0,-1),new k(0,1,0),new k(1,0,0))},Vo=class{constructor(){this.items=[],this.mesh=null}add(e,t,n,r,i,a={}){let o=t?Ma[t]:null,s=a.curl??0,c=a.sag??0;Oo.multiplyMatrices(n,Bo[r]),Oo.decompose(ko,Ao,jo);let l=a.anchor||[0,0,0],u=zo(l[0],l[1],l[2],s,c,new k).multiplyScalar(i).applyQuaternion(Ao);ko.sub(u),this.items.push({kind:e,species:t,L:i,x:ko.x,y:ko.y,z:ko.z,q:Ao.toArray(),pattern:o?o.pattern:0,seed:a.seed??Math.random(),curl:s,sag:c,jaw:a.jaw??0,flags:[a.cloudy??.4,a.wet??1,a.dried??0,a.blood??0]})}static restHeight(e,t){let n=Ma[e],r=0;for(let e=.1;e<.9;e+=.05)r=Math.max(r,Ba(n,e).W);return r*t*.85}static tailAnchor(e){return[0,0,.5-Ma[e].body*.985]}static gillAnchor(e){let t=Ma[e];return[0,t.mouth.y*.5,.5-t.body*(t.mouth.corner+.03)]}build(){let e=new Map;for(let t of this.items){let n=t.kind+`:`+(t.species||``);e.has(n)||e.set(n,{kind:t.kind,species:t.species})}let t=[],n=new Map;for(let[r,i]of e){let e=i.species?Ma[i.species]:null,a=t=>{switch(i.kind){case`split`:return no(e,{lod:t});case`head`:return to(e,{lod:t,pose:`dead`,u1:e.opercle+.02,eyes:t===0});case`trunk`:return to(e,{lod:t,pose:`dead`,u0:e.opercle+.02});case`ice`:return Io(t);case`leaf`:return Lo(t);case`lobster`:return Ro(t);default:return to(e,{lod:t,pose:`dead`,eyes:t===0})}};n.set(r,t.length);let o=a(1);t.push({geometry:a(0)},{geometry:o},{geometry:o,shadow:!0,shadowOnly:!0})}let r=this.items.length,i=new ja(`FishProps`,t,{maxInstances:Math.max(1,r),fade:!0}),a=i.data;this.kind0=new Uint16Array(r),this.pos=new Float32Array(r*4),this.items.forEach((e,t)=>{let r=t*16;a.set([e.x,e.y,e.z,e.L],r),a.set(e.q,r+4),a.set([e.pattern+e.seed%1*.9,e.curl,e.sag,e.jaw],r+8),a.set(e.flags,r+12),this.kind0[t]=n.get(e.kind+`:`+(e.species||``)),this.pos.set([e.x,e.y,e.z,e.L],t*4)}),i.upload(),this.batch=i,this.material=To(i);let o=i.createMesh(this.material,{castShadow:!0,receiveShadow:!0});o.name=`village_fish`,this.fadeMaterial=To(i,{fade:!0}),o.add(i.createFadeMesh(this.fadeMaterial));let s=o.onBeforeRender;return this._frame=-1,o.onBeforeRender=(e,t,n,r,i,a)=>{n.isPerspectiveCamera&&this.cull(n,P.frame),s(e,t,n,r,i,a)},this.mesh=o,this.items=null,o}cull(e,t){if(t===this._frame)return;this._frame=t,e.updateMatrixWorld(),Oo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),Mo.setFromProjectionMatrix(Oo,e.coordinateSystem,e.reversedDepth);let n=e.position,r=this.pos,i=this.batch,a=this.kind0.length;i.begin();for(let e=0;e<a;e++){let t=r[e*4]-n.x,a=r[e*4+1]-n.y,o=r[e*4+2]-n.z,s=r[e*4+3],c=Math.sqrt(t*t+a*a+o*o);if(c>Eo)continue;let l=this.kind0[e];if(c<Do&&i.add(l+2,e),No.center.set(r[e*4],r[e*4+1],r[e*4+2]),No.radius=s*.8,!Mo.intersectsSphere(No))continue;let u=s*28,d=Eo*.9;if(c>d)i.addFade(l+(c<u?0:1),e,1-io(c,d,Eo),!1);else if(c>u*.88&&c<u){let t=io(c,u*.88,u);i.addFade(l,e,t,!0),i.addFade(l+1,e,t,!1)}else i.add(l+(c<u?0:1),e)}i.commit()}},Ho=e=>Math.min(1,Math.max(0,e)),B=(e,t,n)=>e+(t-e)*n,Uo=(e,t,n)=>{let r=Ho((n-e)/(t-e));return r*r*(3-2*r)},Wo=[4,4,3,3,8,10],Go=1025,Ko=class{constructor(){this.zAft=-3.9,this.zBow=4.3,this.length=this.zBow-this.zAft,this.deckY=.35,this.shell=.07,this.houseBack=-.35,this.houseFront=1.45;let e=.2,t=.45,n=this.keelY(1),r=this.sheerY(1),i=this.zBow-e*r,a=Math.sqrt(1.04),o=n+t;this.stem={k:e,R:t,yF:n,zW:i,yc:o,zc:i+e*o-t*a,yT:o-t*e/a},this._setback=new Map,this._sectionCache=new Map,this.analyze()}sheerZ(e){return this.zAft+this.length*e}tAtSheerZ(e){return Ho((e-this.zAft)/this.length)}sheerY(e){let t=Math.max(0,1-e/.2);return .98+.62*e**2.2+.04*t*t}sheerX(e){if(e<=.42){let t=1-e/.42;return 1.45-.17*t*t}return 1.45*(1-((e-.42)/.58)**2.6)}keelY(e){return e<=.45?-.23-.22*Math.sin(Math.PI*.5*e/.45):-.45+.33*Uo(.45,1,e)**1.6}chineX(e){if(e<=.42){let t=1-e/.42;return 1.26-.1*t*t}let t=(e-.42)/.58;return 1.26*Math.max(0,1-t**1.7)**1.15}chineY(e){return B(.01,-.045,Uo(0,.45,e))+.33*Uo(.5,1,e)**1.3}bilgeTangent(e){return B(.2,.24,Uo(0,.4,e))*(1-.55*Uo(.6,1,e))}bottomConvexity(e){return B(.025,.012,Uo(.55,.95,e))}flare(e){return B(-.012,.075,Uo(.3,.85,e))*(1-.3*Uo(.9,1,e))}bowBlend(e){return e>.55?((e-.55)/.45)**2:0}stemZ(e){let t=this.stem;if(e>=t.yT)return t.zW+t.k*e;let n=e-t.yc;return t.zc+Math.sqrt(Math.max(0,t.R*t.R-n*n))}controlPoints(e){let t=[0,this.keelY(e)],n=[this.chineX(e),this.chineY(e)],r=[this.sheerX(e),this.sheerY(e)],i=n[0]-t[0],a=n[1]-t[1],o=Math.hypot(i,a),s=i/o,c=a/o,l=r[0]-n[0],u=r[1]-n[1],d=Math.hypot(l,u),f=l/d,p=u/d,m=Uo(0,.3,n[0]),h=Math.min(this.bilgeTangent(e),.3*o,.3*d),g=this.bottomConvexity(e)*o*m,_=[t[0]+s*o*.5+c*g,t[1]+c*o*.5-s*g],v=[n[0]-s*h,n[1]-c*h],y=[n[0]+f*h,n[1]+p*h],b=Math.acos(Math.min(1,Math.max(-1,s*f+c*p))),x=f-s,S=p-c,C=Math.hypot(x,S),ee=C>1e-6?h*Math.tan(b/4)/C:0,te=[n[0]+x*ee,n[1]+S*ee],w=this.flare(e)*d*m;return[t,_,v,te,y,[n[0]+f*d*.5-p*w,n[1]+p*d*.5+f*w],r]}sectionPoints(e,t=1){let n=e+`:`+t,r=this._sectionCache.get(n);if(r)return r;let i=this.controlPoints(e),a=i.length,o=[[2*i[0][0]-i[1][0],2*i[0][1]-i[1][1]],...i,[2*i[a-1][0]-i[a-2][0],2*i[a-1][1]-i[a-2][1]]],s=Wo.reduce((e,t)=>e+t,0)*t+1,c=new Float64Array(s*2),l=0,u=[0,0];for(let e=0;e<Wo.length;e++){let n=Wo[e]*t;for(let t=0;t<n;t++)qo(o[e],o[e+1],o[e+2],o[e+3],t/n,u),c[l++]=Math.max(0,u[0]),c[l++]=u[1]}return c[l++]=i[a-1][0],c[l++]=i[a-1][1],this._sectionCache.size>4096&&this._sectionCache.clear(),this._sectionCache.set(n,c),c}setback(e=1){let t=this._setback.get(e);if(t)return t;let n=this.sectionPoints(1,e),r=n.length/2;t=new Float64Array(r);for(let e=0;e<r;e++)t[e]=this.zBow-this.stemZ(n[2*e+1]);return t[r-1]=0,this._setback.set(e,t),t}sectionCount(e=1){return Wo.reduce((e,t)=>e+t,0)*e+1}station(e,t=1){let n=this.sectionPoints(e,t),r=this.setback(t),i=this.sheerZ(e),a=this.bowBlend(e),o=[];for(let e=0;e<r.length;e++)o.push(new k(n[2*e],n[2*e+1],i-a*r[e]));return o}stationParams(e){let t=e=>1+2.2*Uo(.62,1,e)+.5*(1-Uo(0,.08,e)),n=2e3,r=new Float64Array(2001);for(let e=1;e<=n;e++)r[e]=r[e-1]+t((e-.5)/n)/n;let i=r[n],a=[],o=0;for(let t=0;t<e;t++){let s=i*t/(e-1);for(;o<n&&r[o+1]<s;)o++;let c=(s-r[o])/Math.max(1e-12,r[o+1]-r[o]);a.push(t===e-1?1:(o+Ho(c))/n)}return a}halfBreadth(e,t){let n=this.sectionPoints(e,2),r=n.length/2;if(t>=n[2*r-1])return n[2*r-2];for(let e=r-2;e>=0;e--){let r=n[2*e+1],i=n[2*e+3];if(t>=r&&t<=i){let a=(t-r)/Math.max(1e-9,i-r);return B(n[2*e],n[2*e+2],a)}}return 0}tAt(e,t){let n=0,r=1;for(let i=0;i<40;i++){let i=(n+r)*.5;this.zOnStation(i,t)<e?n=i:r=i}return(n+r)*.5}zOnStation(e,t){let n=this.bowBlend(e);if(n===0)return this.sheerZ(e);let r=this.sectionPoints(e,2),i=this.setback(2),a=r.length/2,o=0;if(t<=r[1])o=i[0];else if(t>=r[2*a-1])o=0;else for(let e=0;e<a-1;e++){let n=r[2*e+1],a=r[2*e+3];if(t>=n&&t<=a){o=B(i[e],i[e+1],(t-n)/Math.max(1e-9,a-n));break}}return this.sheerZ(e)-n*o}hullXAt(e,t){return this.halfBreadth(this.tAt(e,t),t)}analyze(){let e=this.setback(3),t=e.length,n=[];for(let r=0;r<=480;r++){let i=r/480,a=this.sectionPoints(i,3),o=this.sheerZ(i),s=this.bowBlend(i);for(let r=0;r<t-1;r++){let t=a[2*r+1],i=a[2*r+3];if(t<=0&&i>0){let c=-t/(i-t);n.push([o-s*B(e[r],e[r+1],c),B(a[2*r],a[2*r+2],c)]);break}}}n.sort((e,t)=>e[0]-t[0]),this.wlStart=n[0][0],this.wlEnd=n[n.length-1][0],this._beamTable=new Float64Array(513),this._tableZ0=this.wlStart,this._tableDz=(this.wlEnd-this.wlStart)/512;let r=0;for(let e=0;e<=512;e++){let t=this.wlStart+e*this._tableDz;for(;r<n.length-2&&n[r+1][0]<t;)r++;let i=n[r],a=n[r+1],o=Ho((t-i[0])/Math.max(1e-9,a[0]-i[0]));this._beamTable[e]=B(i[1],a[1],o)}let i=.02,a=this.zAft-.02,o=Math.ceil((this.wlEnd+.05-a)/i),s=new Float32Array(75*o).fill(1/0),c=[];for(let n=0;n<=480;n++){let r=n/480,i=this.sectionPoints(r,3),a=this.sheerZ(r),o=this.bowBlend(r),s=new Float64Array(t*3);for(let n=0;n<t;n++)s[3*n]=i[2*n],s[3*n+1]=i[2*n+1],s[3*n+2]=a-o*e[n];c.push(s)}let l=(e,t,n)=>{if(Math.min(e[1],t[1],n[1])>.01)return;let r=Math.min(e[0],t[0],n[0]),c=Math.max(e[0],t[0],n[0]),l=Math.min(e[2],t[2],n[2]),u=Math.max(e[2],t[2],n[2]),d=Math.max(0,Math.ceil((r-0)/i-.5)),f=Math.min(74,Math.floor((c-0)/i-.5)),p=Math.max(0,Math.ceil((l-a)/i-.5)),m=Math.min(o-1,Math.floor((u-a)/i-.5));if(d>f||p>m)return;let h=(t[2]-n[2])*(e[0]-n[0])+(n[0]-t[0])*(e[2]-n[2]);if(!(Math.abs(h)<1e-12))for(let r=p;r<=m;r++){let o=a+(r+.5)*i;for(let a=d;a<=f;a++){let c=0+(a+.5)*i,l=((t[2]-n[2])*(c-n[0])+(n[0]-t[0])*(o-n[2]))/h,u=((n[2]-e[2])*(c-n[0])+(e[0]-n[0])*(o-n[2]))/h,d=1-l-u;if(l<-1e-9||u<-1e-9||d<-1e-9)continue;let f=l*e[1]+u*t[1]+d*n[1],p=r*75+a;f<s[p]&&(s[p]=f)}}},u=[0,0,0],d=[0,0,0],f=[0,0,0],p=[0,0,0],m=(e,t,n)=>(n[0]=e[3*t],n[1]=e[3*t+1],n[2]=e[3*t+2],n);for(let e=0;e<480;e++)for(let n=0;n<t-1;n++)m(c[e],n,u),m(c[e+1],n,d),m(c[e+1],n+1,f),m(c[e],n+1,p),l(u,d,f),l(u,f,p);this._field={bottom:s,nx:75,nz:o,cell:i,x0:0,z0:a};let h=0,g=0,_=0,v=0,y=0;for(let e=0;e<o;e++){let t=a+(e+.5)*i;for(let n=0;n<75;n++){let r=s[e*75+n];if(!(r<0))continue;let a=i*i*2;h+=a,_+=a*t,g+=a*-r,v+=a*-r*t,y+=a*-r*(r*.5)}}this.waterplaneArea=h,this.canoeVolume=g,this.centerOfFlotationZ=_/h,this.centerOfBuoyancy=new k(0,y/g,v/g)}halfBeamAt(e){if(e<this.wlStart||e>this.wlEnd)return 0;let t=(e-this._tableZ0)/this._tableDz,n=Math.min(this._beamTable.length-2,Math.max(0,Math.floor(t)));return B(this._beamTable[n],this._beamTable[n+1],Ho(t-n))}draftAt(e){let{bottom:t,nx:n,nz:r,cell:i,z0:a}=this._field,o=(e-a)/i-.5;if(o<-.5||o>r-.5)return 0;let s=Math.min(r-2,Math.max(0,Math.floor(o))),c=t[s*n],l=t[(s+1)*n];return B(c<0?-c:0,l<0?-l:0,Ho(o-s))}bottomAt(e,t){let{bottom:n,nx:r,nz:i,cell:a,x0:o,z0:s}=this._field,c=Math.floor((Math.abs(e)-o)/a),l=Math.floor((t-s)/a);return c<0||c>=r||l<0||l>=i?1/0:n[l*r+c]}buildHullSamples(e=8){let{bottom:t,nx:n,nz:r,cell:i,x0:a,z0:o}=this._field,s=this.wlEnd-this.wlStart,c=[];for(let t=0;t<e;t++)c.push([0,1].map(()=>({a:0,x2:0,z:0,v:0})));for(let l=0;l<r;l++){let r=o+(l+.5)*i,u=Math.min(e-1,Math.max(0,Math.floor((r-this.wlStart)/s*e))),d=this.halfBeamAt(r);for(let e=0;e<n;e++){let o=t[l*n+e];if(!(o<0))continue;let s=a+(e+.5)*i,f=+(d>0&&s>d*.5),p=i*i,m=c[u][f];m.a+=p,m.x2+=p*s*s,m.z+=p*r,m.v+=p*-o}}let l=[];for(let t=0;t<e;t++)for(let e=0;e<2;e++){let n=c[t][e];if(n.a<=0)continue;let r=Math.sqrt(n.x2/n.a),i=n.z/n.a,a=-n.v/n.a,o=Math.min(0,this.bottomAt(r,i));l.push({position:new k(r,a,i),area:n.a,depth:-a,bottomY:o}),l.push({position:new k(-r,a,i),area:n.a,depth:-a,bottomY:o})}return l}};function qo(e,t,n,r,i,a){let o=Math.max(1e-5,Math.sqrt(Math.hypot(t[0]-e[0],t[1]-e[1]))),s=Math.max(1e-5,Math.sqrt(Math.hypot(n[0]-t[0],n[1]-t[1]))),c=Math.max(1e-5,Math.sqrt(Math.hypot(r[0]-n[0],r[1]-n[1]))),l=o,u=l+s,d=u+c,f=l+(u-l)*i;for(let i=0;i<2;i++){let o=((l-f)*e[i]+(f-0)*t[i])/(l-0),s=((u-f)*t[i]+(f-l)*n[i])/(u-l),c=((d-f)*n[i]+(f-u)*r[i])/(d-u),p=((u-f)*o+(f-0)*s)/(u-0),m=((d-f)*s+(f-l)*c)/(d-l);a[i]=((u-f)*p+(f-l)*m)/(u-l)}return a}var Jo=new Set([`position`,`normal`,`uv`,`color`,`aux`]),Yo=new De,Xo=new k,Zo=new D,Qo=new he,$o=new k;function V(e=0,t=0,n=0,r=0,i=0,a=0,o=1,s=o,c=o,l=`XYZ`){return Qo.set(r,i,a,l),Zo.setFromEuler(Qo),new j().compose(Xo.set(e,t,n),Zo,$o.set(o,s,c))}function es(e,t,n=0){let r=t.clone().normalize(),i=new D().setFromUnitVectors(new k(0,1,0),r);return n&&i.multiply(new D().setFromAxisAngle(new k(0,1,0),n)),new j().compose(e,i,new k(1,1,1))}function ts(e){return e instanceof De?e:Yo.set(e).clone()}function ns(e,{color:t=16777215,rough:n=.5,metal:r=0,pattern:i=0,anim:a=0,matrix:o=null}={}){for(let t of Object.keys(e.attributes))Jo.has(t)||e.deleteAttribute(t);e.morphAttributes={},e.clearGroups();let s=e.attributes.position.count;if(!e.index){let t=Array(s);for(let e=0;e<s;e++)t[e]=e;e.setIndex(t)}if(e.attributes.normal||e.computeVertexNormals(),e.attributes.uv||e.setAttribute(`uv`,new M(new Float32Array(s*2),2)),!e.attributes.color){let n=ts(t),r=new Float32Array(s*3);for(let e=0;e<s;e++)r[e*3]=n.r,r[e*3+1]=n.g,r[e*3+2]=n.b;e.setAttribute(`color`,new M(r,3))}if(!e.attributes.aux){let t=new Float32Array(s*4);for(let e=0;e<s;e++)t[e*4]=n,t[e*4+1]=r,t[e*4+2]=i,t[e*4+3]=a;e.setAttribute(`aux`,new M(t,4))}for(let t of Object.keys(e.attributes)){let n=e.attributes[t];(!(n.array instanceof Float32Array)||n.isInterleavedBufferAttribute)&&e.setAttribute(t,new M(Float32Array.from({length:n.count*n.itemSize},(e,t)=>n.array[t]),n.itemSize))}return o&&e.applyMatrix4(o),e}var rs=class{constructor(){this.buckets=new Map}add(e,t,n){let r=ns(t,n);return this.buckets.has(e)||this.buckets.set(e,[]),this.buckets.get(e).push(r),r}merged(e){let t=this.buckets.get(e);if(!t||t.length===0)return null;let n=t.length===1?t[0]:Vn(t,!1);if(!n)throw Error(`BoatModel: failed to merge bucket `+e);return n.computeBoundingBox(),n.computeBoundingSphere(),n}};function is(e){let t=e.length===1?e[0]:Vn(e,!1);return t.computeBoundingBox(),t.computeBoundingSphere(),t}function H(e,t,n){let r=new Sn(e,t,n),i=r.attributes.uv,a=[[n,t],[n,t],[e,n],[e,n],[e,t],[e,t]];for(let e=0;e<6;e++)for(let t=0;t<4;t++){let n=e*4+t;i.setXY(n,i.getX(n)*a[e][0],i.getY(n)*a[e][1])}return r}function U(e,t,n,r=.02,i=2){let a=new zn(e,t,n,i,Math.min(r,e/2-1e-4,t/2-1e-4,n/2-1e-4)),o=a.attributes.uv;for(let r=0;r<o.count;r++)o.setXY(r,o.getX(r)*Math.max(e,n),o.getY(r)*t);return a}function W(e,t,n,r=12,i=1,a=!1,o=0,s=Math.PI*2){let c=new wn(e,t,n,r,i,a,o,s),l=c.attributes.uv,u=Math.max(e,t)*s;for(let e=0;e<l.count;e++)l.setXY(e,l.getX(e)*u,l.getY(e)*n);return c}function G(e,t,n,r=8,i=n){let a=new k().subVectors(t,e),o=W(i,n,a.length(),r,1,!1);return o.applyMatrix4(es(new k().addVectors(e,t).multiplyScalar(.5),a)),o}function as(e,t=12,n=8,r=0,i=Math.PI*2,a=0,o=Math.PI){return new Cn(e,t,n,r,i,a,o)}function os(e,t,n=8,r=24,i=Math.PI*2){let a=new Dn(e,t,n,r,i),o=a.attributes.uv;for(let n=0;n<o.count;n++)o.setXY(n,o.getX(n)*e*i,o.getY(n)*2*Math.PI*t);return a}function K(e,t=16){return new On(e.map(e=>new E(Math.max(0,e[0]),e[1])),t)}function ss(e,t,n=32,r=6,i=!1,a=.5){let o=new $e(e,i,`catmullrom`,a),s=new In(o,n,t,r,i),c=o.getLength(),l=s.attributes.uv;for(let e=0;e<l.count;e++)l.setXY(e,l.getX(e)*c,l.getY(e));return s}function cs(e,{flip:t=!1,uvFn:n=null,closeJ:r=!1}={}){let i=e.length,a=e[0].length,o=new Float32Array(i*a*3),s=new Float32Array(i*a*2),c=0;for(let t=0;t<i;t++){t>0&&(c+=e[t][0].distanceTo(e[t-1][0]));let r=0;for(let i=0;i<a;i++){let l=e[t][i];i>0&&(r+=l.distanceTo(e[t][i-1]));let u=t*a+i;if(o[u*3]=l.x,o[u*3+1]=l.y,o[u*3+2]=l.z,n){let e=n(l,t,i,c,r);s[u*2]=e[0],s[u*2+1]=e[1]}else s[u*2]=c,s[u*2+1]=r}}let l=[],u=r?a:a-1;for(let e=0;e<i-1;e++)for(let n=0;n<u;n++){let r=(n+1)%a,i=e*a+n,o=(e+1)*a+n,s=(e+1)*a+r,c=e*a+r;t?l.push(i,o,c,o,s,c):l.push(i,c,o,c,s,o)}let d=new N;return d.setAttribute(`position`,new M(o,3)),d.setAttribute(`uv`,new M(s,2)),d.setIndex(l),d.computeVertexNormals(),d}function ls(e,t){let n=new k;for(let t of e)n.add(t);n.divideScalar(e.length);let r=[n.x,n.y,n.z];for(let t of e)r.push(t.x,t.y,t.z);let i=[];for(let t=0;t<e.length;t++)i.push(0,1+t,1+(t+1)%e.length);let a=new N;return a.setAttribute(`position`,new M(r,3)),a.setIndex(i),us(a,t),a.computeVertexNormals(),ds(a,t),a}function us(e,t){let n=e.attributes.position,r=e.index.array,i=new k,a=new k,o=new k,s=new k,c=new k;for(let e=0;e<r.length;e+=3)i.fromBufferAttribute(n,r[e]),a.fromBufferAttribute(n,r[e+1]),o.fromBufferAttribute(n,r[e+2]),s.subVectors(a,i).cross(o.sub(i)),c.add(s);if(c.dot(t)<0){let t=Array.from(r);for(let e=0;e<t.length;e+=3){let n=t[e+1];t[e+1]=t[e+2],t[e+2]=n}e.setIndex(t)}return e}function ds(e,t){let n=t.clone().normalize(),r=Math.abs(n.y)>.9?new k(1,0,0):new k(0,1,0).cross(n).normalize(),i=new k().crossVectors(n,r),a=e.attributes.position,o=new Float32Array(a.count*2),s=new k;for(let e=0;e<a.count;e++)s.fromBufferAttribute(a,e),o[e*2]=s.dot(r),o[e*2+1]=s.dot(i);return e.setAttribute(`uv`,new M(o,2)),e}function fs(e,t,n,{edges:r=!0,back:i=!0,front:a=!0}={}){let o=e.map(e=>new E(e[0],e[1])),s=t.map(e=>e.map(e=>new E(e[0],e[1])));dt.isClockWise(o)&&o.reverse();for(let e of s)dt.isClockWise(e)||e.reverse();let c=dt.triangulateShape(o,s),l=o.concat(...s),u=[],d=e=>{let t=[],r=[];for(let i of l){let a=n(i.x,i.y,e);t.push(a.x,a.y,a.z),r.push(i.x,i.y)}let i=[];for(let e of c){let t=l[e[0]],n=l[e[1]],r=l[e[2]];Math.abs((n.x-t.x)*(r.y-t.y)-(r.x-t.x)*(n.y-t.y))>1e-10&&i.push(e[0],e[1],e[2])}let a=new N;a.setAttribute(`position`,new M(t,3)),a.setAttribute(`uv`,new M(r,2)),a.setIndex(i);let s=o[0],u=n(s.x,s.y,e).sub(n(s.x,s.y,1-e));us(a,u),a.computeVertexNormals();let d=a.attributes.normal;u.normalize();for(let e=0;e<d.count;e++)Math.hypot(d.getX(e),d.getY(e),d.getZ(e))<.5&&d.setXYZ(e,u.x,u.y,u.z);return a};if(a&&u.push(d(0)),i&&u.push(d(1)),r){let e=[],t=[],r=[],i=[o,...s],a=new k,c=new k,l=new k,d=new k,f=new k,p=new k;for(let o of i){let i=0;for(let s=0;s<o.length;s++){let u=o[s],m=o[(s+1)%o.length],h=u.distanceTo(m);if(h<1e-6)continue;a.copy(n(u.x,u.y,0)),c.copy(n(u.x,u.y,1)),l.copy(n(m.x,m.y,0)),d.copy(n(m.x,m.y,1));let g=a.distanceTo(c),_=e.length/3;e.push(a.x,a.y,a.z,l.x,l.y,l.z,d.x,d.y,d.z,c.x,c.y,c.z),t.push(i,0,i+h,0,i+h,g,i,g),i+=h;let v=(u.x+m.x)/2,y=(u.y+m.y)/2,b=(m.y-u.y)/h*.01,x=-(m.x-u.x)/h*.01;p.copy(n(v+b,y+x,0)).sub(n(v,y,0)),f.subVectors(l,a).cross(Xo.subVectors(c,a)),f.dot(p)>=0?r.push(_,_+1,_+2,_,_+2,_+3):r.push(_,_+2,_+1,_,_+3,_+2)}}if(e.length){let n=new N;n.setAttribute(`position`,new M(e,3)),n.setAttribute(`uv`,new M(t,2)),n.setIndex(r),n.computeVertexNormals(),u.push(n)}}return u.length===1?u[0]:Vn(u,!1)}function ps(e,{closed:t=!1,flip:n=!1}={}){let r=t?e.map(e=>[...e,e[0].clone()]):e,i=cs(r,{flip:n});if(t){let e=r[0].length,t=i.attributes.normal,n=new k,a=new k;for(let i=0;i<r.length;i++){let r=i*e,o=i*e+e-1;n.fromBufferAttribute(t,r),a.fromBufferAttribute(t,o),n.add(a).normalize(),t.setXYZ(r,n.x,n.y,n.z),t.setXYZ(o,n.x,n.y,n.z)}}return i}function ms(e,t){let n=e.attributes.position,r=new Float32Array(n.count*3),i=new k;for(let e=0;e<n.count;e++){i.fromBufferAttribute(n,e);let a=ts(t(i,e));r[e*3]=a.r,r[e*3+1]=a.g,r[e*3+2]=a.b}return e.setAttribute(`color`,new M(r,3)),e}function hs(e,t){let n=e.attributes.position,r=new Float32Array(n.count*4),i=new k;for(let e=0;e<n.count;e++){i.fromBufferAttribute(n,e);let a=t(i,e);r[e*4]=a[0],r[e*4+1]=a[1],r[e*4+2]=a[2],r[e*4+3]=a[3]}return e.setAttribute(`aux`,new M(r,4)),e}function gs(e){return e.index?e.index.count/3:e.attributes.position.count/3}var _s={gelcoat:15855334,lining:15328988,deck:14867919,antifouling:8002837,stainless:13685718},q=(e,t,n)=>new k(e,t,n);function vs(e,t){ys(e,t),Cs(e,t),Os(e,t),As(e,t),Ps(e,t),Is(e,t)}function ys(e,t){let n=t.stationParams(60).map(e=>t.station(e,1)),r=e=>[e.z,e.y];e.add(`hull`,cs(n,{uvFn:r}));let i=n.map(e=>e.map(e=>q(-e.x,e.y,e.z)));e.add(`hull`,cs(i,{flip:!0,uvFn:r}));let a=n[0],o=[],s=[],c=[];for(let e of a)o.push(e.x,e.y,e.z,-e.x,e.y,e.z),c.push(e.x,e.y,-e.x,e.y);for(let e=0;e<a.length-1;e++){let t=2*e,n=2*e+1,r=2*e+2,i=2*e+3;a[e].x>1e-5&&s.push(t,n,r),s.push(n,i,r)}let l=new N;l.setAttribute(`position`,new M(o,3)),l.setAttribute(`uv`,new M(c,2)),l.setIndex(s),us(l,q(0,0,-1)),l.computeVertexNormals(),Ts(l,q(0,0,-1)),e.add(`hull`,l)}function bs(e){let t=e.stationParams(28).map(t=>e.station(t,1).filter((e,t,n)=>t%2==0||t===n.length-1)),n=t[0].length,r=[],i=[],a=e=>(r.push(e.x,e.y,e.z),r.length/3-1),o=t.map(e=>e.map(a)),s=t.map(e=>e.map(e=>a(q(-e.x,e.y,e.z))));for(let e=0;e<t.length-1;e++)for(let t=0;t<n-1;t++){let n=o[e][t],r=o[e+1][t],a=o[e+1][t+1],c=o[e][t+1];i.push(n,c,r,c,a,r);let l=s[e][t],u=s[e+1][t],d=s[e+1][t+1],f=s[e][t+1];i.push(l,u,f,u,d,f)}for(let e=0;e<n-1;e++)i.push(o[0][e],s[0][e],o[0][e+1],s[0][e],s[0][e+1],o[0][e+1]);let c=n-1;for(let e=0;e<t.length-1;e++)i.push(o[e][c],s[e][c],o[e+1][c],s[e][c],s[e+1][c],o[e+1][c]);let l=(e,t)=>Math.abs(r[3*e]-r[3*t])+Math.abs(r[3*e+1]-r[3*t+1])+Math.abs(r[3*e+2]-r[3*t+2])<1e-7,u=[];for(let e=0;e<i.length;e+=3){let[t,n,r]=[i[e],i[e+1],i[e+2]];!l(t,n)&&!l(n,r)&&!l(t,r)&&u.push(t,n,r)}let d=new N;return d.setAttribute(`position`,new M(r,3)),d.setIndex(u),d.computeVertexNormals(),d.computeBoundingBox(),d.computeBoundingSphere(),d}var xs=[[3.74,-.093],[3.3,-.2],[3,-.265],[1.5,-.5],[0,-.62],[-1.5,-.7],[-3.05,-.77]];function Ss(e){let t=xs;if(e>=t[0][0])return t[0][1];if(e<=t[t.length-1][0])return t[t.length-1][1];let n=0;for(;n<t.length-2&&e<t[n+1][0];)n++;let r=t[Math.max(0,n-1)],i=t[n],a=t[n+1],o=t[Math.min(t.length-1,n+2)],s=(i[0]-e)/(i[0]-a[0]),c=s*s,l=c*s;return .5*(2*i[1]+(-r[1]+a[1])*s+(2*r[1]-5*i[1]+4*a[1]-o[1])*c+(-r[1]+3*i[1]-3*a[1]+o[1])*l)}var J={zFront:3.74,zAft:-3.05,shoeAft:-3.68,bottom:-.77,shoeTop:-.74};function Cs(e,t){let n=[];for(let e=0;e<=32;e++){let r=e/32,i=B(J.zAft,J.zFront,r**.9),a=Ss(i),o=-t.draftAt(i),s=Math.max(o+.06,a+.02),c=Uo(2.6,J.zFront,i),l=B(.065,.012,c),u=B(.042,.008,c),d=B(s,a,.55),f=[[l,s],[B(l,u,.6),d],[u,a+.035],[u*.75,a+.012],[u*.35,a+.002]],p=[];for(let e of f)p.push(q(e[0],e[1],i));p.push(q(0,a,i));for(let e=f.length-1;e>=0;e--)p.push(q(-f[e][0],f[e][1],i));n.push(p)}let r=ps(n);Es(r,e=>q(e.x,0,0),q(0,-1,0)),e.add(`hull`,r),e.add(`hull`,ls(n[0],q(0,0,-1))),e.add(`hull`,ls(n[32],q(0,0,1)));let i=J.zAft-J.shoeAft,a=H(.075,J.shoeTop-J.bottom,i);a.translate(0,(J.shoeTop+J.bottom)/2,(J.zAft+J.shoeAft)/2),e.add(`hull`,a),e.add(`fittings`,G(q(0,J.shoeTop,-3.58),q(0,J.shoeTop+.03,-3.58),.03,10),{color:11564618,rough:.4,metal:1}),e.add(`fittings`,G(q(0,-.53,J.zAft+.02),q(0,-.53,-3.27),.024,10),{color:13225168,rough:.25,metal:1}),e.add(`hull`,G(q(0,-.53,J.zAft+.06),q(0,-.53,J.zAft-.03),.05,12,.04))}function ws(e){let t=(J.zFront-J.zAft)/240,n=0;for(let r=0;r<240;r++){let i=J.zAft+(r+.5)*t,a=Math.max(0,-e.draftAt(i)-Ss(i)),o=Uo(2.6,J.zFront,i);n+=(B(.065,.012,o)+B(.042,.008,o))*a*t}return n+.075*(J.shoeTop-J.bottom)*(J.zAft-J.shoeAft)}function Ts(e,t){let n=e.attributes.normal;for(let e=0;e<n.count;e++)Math.hypot(n.getX(e),n.getY(e),n.getZ(e))<.5&&n.setXYZ(e,t.x,t.y,t.z)}function Es(e,t,n){let r=e.attributes.position,i=e.attributes.normal,a=0,o=q(0,0,0),s=q(0,0,0);for(let e=0;e<r.count;e++){o.fromBufferAttribute(r,e),s.fromBufferAttribute(i,e);let c=t(o);a+=c.lengthSq()>1e-10?s.dot(c):s.dot(n)}if(a<0){let t=Array.from(e.index.array);for(let e=0;e<t.length;e+=3){let n=t[e+1];t[e+1]=t[e+2],t[e+2]=n}e.setIndex(t),e.computeVertexNormals()}return e}function Ds(e,t,n){return e.halfBreadth(t,n)-e.shell}function Os(e,t){let n=t.shell/t.length,r=t.tAtSheerZ(t.houseFront),i=[];for(let e=0;e<=40;e++){let a=B(n,r,e/40),o=t.sheerZ(a),s=t.sheerY(a),c=[];for(let e=0;e<=7;e++){let n=B(t.deckY,s,e/7);c.push(q(Ds(t,a,n),n,o))}i.push(c)}let a=e=>[e.z,e.y],o=cs(i,{uvFn:a,flip:!0}),s=cs(i.map(e=>e.map(e=>q(-e.x,e.y,e.z))),{uvFn:a});e.add(`gelcoat`,o,{color:_s.lining,rough:.4}),e.add(`gelcoat`,s,{color:_s.lining,rough:.4});let c=t.zAft+t.shell,l=[],u=[],d=[];for(let e=0;e<=7;e++){let r=B(t.deckY,t.sheerY(n),e/7),i=Ds(t,n,r);l.push(i,r,c,-i,r,c),u.push(i,r,-i,r)}for(let e=0;e<7;e++){let t=2*e,n=2*e+1,r=2*e+2,i=2*e+3;d.push(t,r,n,n,r,i)}let f=new N;f.setAttribute(`position`,new M(l,3)),f.setAttribute(`uv`,new M(u,2)),f.setIndex(d),us(f,q(0,0,1)),f.computeVertexNormals(),e.add(`gelcoat`,f,{color:_s.lining,rough:.4})}function ks(e,t,n){let r=Math.max(.001,e.sheerX(t)-e.shell),i=Math.min(1,Math.abs(n)/r);return e.sheerY(t)+.06*(1-i*i)}function As(e,t){let n=t.shell/t.length,r=t.tAtSheerZ(t.houseFront),i={color:_s.deck,rough:.5,pattern:1},a=e=>[e.x,e.z],o=[];for(let e=0;e<=40;e++){let i=B(n,r,e/40),a=t.sheerZ(i),s=Ds(t,i,t.deckY),c=[];for(let e=0;e<=8;e++)c.push(q(B(s,-s,e/8),t.deckY,a));o.push(c)}let s=cs(o,{uvFn:a});us(s,q(0,1,0)),s.computeVertexNormals(),e.add(`gelcoat`,s,i);let c=1;for(;t.sheerX(c)-t.shell<.012;)c-=5e-4;let l=[];for(let e=0;e<=30;e++){let n=B(r,c,1-(1-e/30)**1.3),i=t.sheerZ(n),a=Math.max(.012,t.sheerX(n)-t.shell),o=[];for(let e=0;e<=12;e++){let r=B(a,-a,e/12);o.push(q(r,ks(t,n,r),i))}l.push(o)}let u=cs(l,{uvFn:a});us(u,q(0,1,0)),u.computeVertexNormals(),e.add(`gelcoat`,u,i);for(let n of[1,-1]){let r=[],i=t.houseBack,a=t.houseFront;for(let e=0;e<=12;e++){let n=B(i,a,e/12);r.push([n,js(t,n)-.045])}for(let e=12;e>=0;e--){let n=B(i,a,e/12);r.push([n,t.sheerX(t.tAtSheerZ(n))-t.shell+.01])}let o=fs(r,[],(e,r,i)=>{let a=t.tAtSheerZ(e);return q(n*r,t.sheerY(a)-(i?.04:0),e)});hs(o,e=>[.5,0,+(e.y>t.sheerY(t.tAtSheerZ(e.z))-.02),0]),e.add(`gelcoat`,o,{color:_s.deck})}let d=t.deckY+.008;for(let[t,n,r,i]of[[.74,.03,0,-1.25],[.74,.03,0,-1.95],[.03,.73,.355,-1.6],[.03,.73,-.355,-1.6]]){let a=H(t,.016,n);a.translate(r,d,i),e.add(`gelcoat`,a,{color:14078404,rough:.45})}e.add(`fittings`,G(q(-.05,t.deckY+.004,-1.45),q(.05,t.deckY+.004,-1.45),.006,6),{color:_s.stainless,rough:.3,metal:1})}function js(e,t){return e.sheerX(e.tAtSheerZ(t))-.2}var Ms=.045;function Ns(e,t,n,r,i){let a=(e+t)/2;return[[e,n-.012],[e,n+Ms-.012],[e+.01,n+Ms-.002],[a,n+Ms+.004],[t-.01,n+Ms-.002],[t,n+Ms-.012],[t,n-.026],[t-.018,n-.03]].map(e=>q(i*Math.max(0,e[0]),e[1],r))}function Ps(e,t){let n=(t.shell+.03)/t.length;for(let r of[1,-1]){let i=[];for(let e=0;e<=60;e++){let a=B(n,1,1-(1-e/60)**1.25),o=t.sheerX(a),s=t.sheerZ(a),c=o+.022;e===60&&(c=0,s+=.03),i.push(Ns(Math.max(0,o-t.shell-.03),c,t.sheerY(a),s,r))}let a=ps(i);Es(a,e=>q(e.x-r*(t.sheerX(t.tAtSheerZ(e.z))-.03),e.y-t.sheerY(t.tAtSheerZ(e.z))-.01,0),q(0,1,0)),Fs(a,i),e.add(`wood`,a,{rough:.32}),e.add(`wood`,ls(i[0],q(0,0,-1)),{rough:.32})}let r=t.sheerY(0),i=t.sheerX(0)+.022,a=t.zAft+t.shell+.03,o=t.zAft-.022,s=e=>Ns(0,a-o,0,0,1).map(t=>q(e,r+t.y,a-t.x)),c=[];for(let e=0;e<=8;e++)c.push(s(B(-i,i,e/8)));let l=ps(c);Es(l,e=>q(0,e.y-r-.01,e.z-(a+o)/2),q(0,1,0)),Fs(l,c),e.add(`wood`,l,{rough:.32}),e.add(`wood`,ls(c[0],q(-1,0,0)),{rough:.32}),e.add(`wood`,ls(c[8],q(1,0,0)),{rough:.32})}function Fs(e,t){let n=t[0].length,r=e.attributes.uv,i=0;for(let e=0;e<t.length;e++){e>0&&(i+=t[e][3].distanceTo(t[e-1][3]));let a=0;for(let o=0;o<n;o++)o>0&&(a+=t[e][o].distanceTo(t[e][o-1])),r.setXY(e*n+o,i,a)}}function Is(e,t){let n=[-90,-60,-30,0,30,60,90].map(e=>e*Math.PI/180);for(let r of[1,-1]){let i=[];for(let e=0;e<=50;e++){let n=B(0,.992,1-(1-e/50)**1.25),r=t.sheerY(n)-.07,a=t.halfBreadth(n,r);i.push(q(a,r,t.zOnStation(n,r)))}let a=[],o=[];for(let e=0;e<=50;e++){let t=i[e],s=i[Math.max(0,e-1)],c=i[Math.min(50,e+1)],l=c.z-s.z,u=c.x-s.x,d=Math.hypot(u,l)||1,f=l/d,p=-u/d,m=n.map(e=>{let n=.036*Math.cos(e)-.006;return q(r*(t.x+f*n),t.y+.03*Math.sin(e),t.z+p*n)});a.push(m),o.push(q(r*(t.x+f*.034),t.y,t.z+p*.034))}let s=ps(a);Es(s,()=>q(r,0,0),q(r,0,0)),Fs(s,a),e.add(`wood`,s,{rough:.35}),e.add(`wood`,ls(a[0],q(0,0,-1)),{rough:.35}),e.add(`wood`,ls(a[50],q(0,0,1)),{rough:.35}),e.add(`fittings`,ss(o,.0065,64,4),{color:_s.stainless,rough:.22,metal:1})}let r=t.sheerY(0)-.07,i=t.sheerX(0)+.015,a=[];for(let e=0;e<=6;e++){let o=B(-i,i,e/6);a.push(n.map(e=>q(o,r+.03*Math.sin(e),t.zAft-(.036*Math.cos(e)-.006))))}let o=ps(a);Es(o,e=>q(0,0,e.z-t.zAft+.001),q(0,0,-1)),Fs(o,a),e.add(`wood`,o,{rough:.35}),e.add(`wood`,ls(a[0],q(-1,0,0)),{rough:.35}),e.add(`wood`,ls(a[6],q(1,0,0)),{rough:.35})}var Y=(e,t,n)=>new k(e,t,n),Ls={color:_s.stainless,rough:.22,metal:1},Rs={color:10725291,rough:.35,metal:1},zs={color:1710877,rough:.55,metal:0};function Bs(e=[16738835,16052714,1920924],t=.35){let n=[[[0,0],[.03,.004],[.055,.025],[.07,.07],[.075,.12],[.075,.17]],[[.075,.17],[.075,.22],[.075,.27]],[[.075,.27],[.074,.33],[.068,.39],[.052,.435],[.03,.455],[0,.46]]].map((t,n)=>[K(t,12),{color:e[n],rough:.55}]);return n.push([W(.011,.013,.46+t+.06,6).translate(0,(.46+t-.06)/2,0),{color:10254924,rough:.75}]),n}function Vs(e,t,n){Gs(e,t),qs(e,t),Ys(e,t),Xs(e,t),Qs(e,t),ec(e,t),tc(e,t),nc(e,t),ic(e,t,n)}function Hs(e,t,n,r,i,a,o=0){let s=new N;return s.setAttribute(`position`,new M([e.x,e.y,e.z,t.x,t.y,t.z,n.x,n.y,n.z,r.x,r.y,r.z],3)),s.setAttribute(`uv`,new M([0,0,i,0,i,a,0,a],2)),s.setIndex([0,1,2,0,2,3]),s.computeVertexNormals(),{g:s,opts:{rough:i,metal:a,pattern:o}}}var Us={L:.95,W:.55,H:.37},Ws=[[.66,0,-3.25,.02,14201372],[.66,1,-3.23,-.03,3111484],[.64,0,-2.2,-.04,14201372],[-.68,0,-3.25,.03,2040614]];function Gs(e,t){let{L:n,W:r,H:i}=Us;for(let[a,o,s,c,l]of Ws){let u=V(a,t.deckY+.03+o*(i+.035),s,0,c,0),d=(t,n=l)=>{t.g.applyMatrix4(u),e.add(`trap`,t.g,{...t.opts,color:n})},f=r/2,p=n/2;d(Hs(Y(-f,0,p),Y(f,0,p),Y(f,i,p),Y(-f,i,p),r,i)),d(Hs(Y(f,0,-p),Y(-f,0,-p),Y(-f,i,-p),Y(f,i,-p),r,i)),d(Hs(Y(f,0,p),Y(f,0,-p),Y(f,i,-p),Y(f,i,p),n,i)),d(Hs(Y(-f,0,-p),Y(-f,0,p),Y(-f,i,p),Y(-f,i,-p),n,i)),d(Hs(Y(-f,i,p),Y(f,i,p),Y(f,i,-p),Y(-f,i,-p),r,n)),d(Hs(Y(-f,0,-p),Y(f,0,-p),Y(f,0,p),Y(-f,0,p),r,n)),d(Hs(Y(-f,0,.08),Y(f,0,.08),Y(f,i,.08),Y(-f,i,.08),r,i));for(let e of[1,-1]){let t=i*.5,n=[Y(e*f,t-.12,-.35),Y(e*f,t-.12,-.05000000000000002),Y(e*f,t+.12,-.05000000000000002),Y(e*f,t+.12,-.35)],r=[Y(e*.07,t-.045,-.26),Y(e*.07,t-.045,-.14),Y(e*.07,t+.045,-.14),Y(e*.07,t+.045,-.26)];for(let e=0;e<4;e++){let t=(e+1)%4;d(Hs(n[e],n[t],r[t],r[e],n[e].distanceTo(n[t]),n[e].distanceTo(r[e]),1),2510702)}}for(let t of[-.2,0,.2]){let r=H(.05,.032,n+.02);r.translate(t,-.012,0),r.applyMatrix4(u),e.add(`wood`,r,{color:10132114,rough:.8})}for(let t of[-.3,.3]){let n=H(.2,.06,.09);n.translate(.05,.035,t),n.applyMatrix4(u),e.add(`fittings`,n,{color:9320998,rough:.9})}let m=as(.06,8,6);m.scale(1,1.3,1),m.translate(0,i-.1,-.2),m.applyMatrix4(u),e.add(`fittings`,m,{color:11740702,rough:.8})}}var Ks={x:-1,z:-.62,y:1.34};function qs(e,t){let n=t.tAtSheerZ(-.78),r=-(t.sheerX(n)-.035),i=t.sheerY(n)+.045,a=[Y(r,i,-.8),Y(r-.02,i+.45,-.78),Y(r-.05,1.86,-.76),Y(r-.13,2.06,-.74),Y(r-.3,2.11,-.73),Y(r-.43,2.07,-.72)];e.add(`fittings`,ss(a,.03,32,8),Ls);let o=U(.12,.02,.16,.008,1);o.translate(r,i+.01,-.8),e.add(`fittings`,o,Ls);let s=a[a.length-1],c=as(.03,10,6);c.translate(s.x,s.y,s.z),e.add(`fittings`,c,Ls),e.add(`fittings`,G(s,s.clone().add(Y(0,-.12,0)),.01,6),Ls);let l=s.clone().add(Y(0,-.22,0));for(let t of[-.022,.022]){let n=W(.085,.085,.01,16);n.applyMatrix4(V(l.x,l.y,l.z+t,Math.PI/2,0,0)),e.add(`fittings`,n,Rs)}let u=W(.07,.07,.034,16);u.applyMatrix4(V(l.x,l.y,l.z,Math.PI/2,0,0)),e.add(`fittings`,u,{color:2829616,rough:.6});let{x:d,y:f,z:p}=Ks;e.add(`fittings`,G(Y(d,t.deckY,p+.1),Y(d,f-.1,p+.1),.038,12),Rs);let m=H(.2,.012,.2);m.translate(d,t.deckY+.006,p+.1),e.add(`fittings`,m,Rs);let h=W(.075,.075,.17,18);h.applyMatrix4(V(d,f,p+.13,Math.PI/2,0,0)),e.add(`fittings`,h,{color:3817544,rough:.45,metal:.3});let g=K([[0,-.05],[.2,-.05],[.205,-.04],[.1,-.006],[.1,.006],[.205,.04],[.2,.05],[0,.05]],28);g.applyMatrix4(V(d,f,p,Math.PI/2,0,0)),e.add(`fittings`,g,Rs);let _=W(.04,.05,.03,12);_.applyMatrix4(V(d,f,p-.06,Math.PI/2,0,0)),e.add(`fittings`,_,Rs),e.add(`fittings`,ss([Y(d+.05,f,p+.2),Y(d+.12,f-.2,p+.3),Y(d+.1,.6,p+.28),Y(d+.06,t.deckY+.02,p+.25)],.012,20,5),zs),e.add(`fittings`,ss([Y(d-.05,f,p+.2),Y(d-.02,f-.25,p+.32),Y(d+.02,.62,p+.3),Y(d+.02,t.deckY+.02,p+.28)],.012,20,5),zs);let v=[l.clone().add(Y(.07,0,0)),Y(d-.3,f+.35,p+.02),Y(d-.12,f+.2,p),Y(d+.2,f-.02,p-.01),Y(d+.16,f-.25,p-.01),Y(d+.05,.72,p-.1),Y(d+.2,t.deckY+.02,p-.35)];e.add(`fittings`,ss(v,.009,48,4),{color:14991925,rough:.8,pattern:1})}function Js(e,t,n,r,i,a,o){let s=[],c=r*12;for(let l=0;l<=c;l++){let u=l/c,d=l/12*Math.PI*2+o,f=i*(1-.12*u)+.012*Math.sin(l*.9+o*3),p=t+a+u*r*a*1.35+.004*Math.sin(l*1.7+o);s.push(Y(e+Math.cos(d)*f,p,n+Math.sin(d)*f))}let l=s[s.length-1];return s.push(Y(l.x*.7+e*.3+.12,l.y-.01,l.z+.2),Y(l.x+.35,t+a,l.z+.4)),ss(s,a,r*21+10,4)}function Ys(e,t){e.add(`fittings`,Js(-.5,t.deckY,-2.15,5,.22,.011,.3),{color:14991925,rough:.8,pattern:1});let n=t.deckY+.03+Us.H+.012;e.add(`fittings`,Js(-.68,n,-3.2,4,.19,.01,1.7),{color:3108687,rough:.8,pattern:1})}function Xs(e,t){let n=[[-.2,t.deckY+.075,-2.75,Math.PI/2,.4],[.12,t.deckY+.075,-3,Math.PI/2,-.9]];for(let[t,r,i,a,o]of n){let n=V(t,r,i,a,o,0,1,1,1,`YXZ`);for(let[t,r]of Bs(void 0,.3))t.translate(0,-.23,0),t.applyMatrix4(n),e.add(`fittings`,t,r)}}var Zs=[[-1,-2.4],[-1,-1.05],[-1,.65],[1,-1.7]];function Qs(e,t){let n=[[0,0],[.03,.004],[.055,.016],[.07,.04],[.075,.07],[.075,.43],[.07,.46],[.055,.484],[.03,.496],[0,.5]];for(let[r,i]of Zs){let a=r*(t.hullXAt(i,.8099999999999999)+.08),o=K(n,12);o.translate(a,.36,i),e.add(`fittings`,o,{color:1915494,rough:.45});let s=os(.018,.006,5,10);s.translate(a,.878,i),e.add(`fittings`,s,{color:1915494,rough:.45});let c=t.tAtSheerZ(i),l=t.sheerY(c)+.05,u=r*(t.sheerX(c)+.01),d=r*(t.sheerX(c)-t.shell-.05),f=[Y(a,.89,i),Y(a-r*.01,(.86+l)/2,i),Y(u,l,i),Y((u+d)/2,l+.012,i),Y(d,l-.03,i)];e.add(`fittings`,ss(f,.006,16,4),{color:15790056,rough:.8,pattern:1})}}function $s(e,t,n=.2){let r=[],i=W(.011,.011,n*.7,8);i.applyMatrix4(V(0,.045,0,Math.PI/2,0,0)),r.push(i);for(let e of[1,-1]){let t=W(.006,.011,n*.15,8);t.applyMatrix4(V(0,.045,e*n*.425,e*Math.PI/2,0,0)),r.push(t);let i=W(.013,.018,.045,8);i.translate(0,.0225,e*n*.22),r.push(i)}let a=V(e.x,e.y,e.z,0,t,0);return r.map(e=>e.applyMatrix4(a))}function ec(e,t){let n=[];for(let e of[1,-1])for(let r of[-3.6,-1.35]){let i=t.tAtSheerZ(r);n.push(...$s(Y(e*(t.sheerX(i)-.04),t.sheerY(i)+.048,r),0))}let r=t.tAtSheerZ(3.35);n.push(...$s(Y(0,ks(t,r,0),3.35),Math.PI/2,.24));for(let t of n)e.add(`fittings`,t,Ls)}function tc(e,t){let n=t.sheerY(1),r=U(.09,.05,.3,.015,2);r.translate(0,n+.03,t.zBow-.08),e.add(`fittings`,r,Ls);for(let r of[1,-1]){let i=H(.008,.07,.16);i.translate(r*.04,n+.08,t.zBow+.02),e.add(`fittings`,i,Ls)}let i=W(.03,.03,.07,12);i.applyMatrix4(V(0,n+.085,t.zBow+.07,0,0,Math.PI/2)),e.add(`fittings`,i,zs);let a=Y(0,n+.1,t.zBow-.45),o=Y(0,n+.12,t.zBow+.13);e.add(`fittings`,G(a,o,.017,8),Rs);let s=W(.025,.025,.07,10);s.applyMatrix4(V(o.x,o.y,o.z,0,0,Math.PI/2)),e.add(`fittings`,s,Rs);let c=Y(0,-.85,-.4).normalize(),l=new Tn(.12,.34,4);l.rotateY(Math.PI/4),l.scale(1,1,.38),l.applyMatrix4(es(o.clone().add(Y(0,-.02,.02)).addScaledVector(c,.17),c)),e.add(`fittings`,l,Rs);let u=ks(t,t.tAtSheerZ(t.zBow-.75),0),d=W(.035,.045,.04,14);d.translate(0,u+.02,t.zBow-.75),e.add(`fittings`,d,Ls),e.add(`fittings`,ss([a,Y(0,B(a.y,u,.6)+.03,t.zBow-.6),Y(0,u+.04,t.zBow-.75)],.012,10,5),Rs)}function nc(e,t){let n=new wn(.43,.37,.36,4,1);n.rotateY(Math.PI/4),n.scale(1,1,.62),n.translate(-.72,t.deckY+.18,-1.45),e.add(`fittings`,n,{color:2778288,rough:.55});let r=H(.52,.02,.33);r.translate(-.72,t.deckY+.352,-1.45),e.add(`fittings`,r,{color:5909538,rough:.35});let i=.86,a=-.8,o=W(.26,.26,.78,20);o.translate(i,t.deckY+.39,a),e.add(`fittings`,o,{color:2055846,rough:.5});for(let n of[.26,.52]){let r=os(.262,.012,5,24);r.applyMatrix4(V(i,t.deckY+n,a,Math.PI/2,0,0)),e.add(`fittings`,r,{color:2055846,rough:.5})}let s=W(.27,.27,.03,20);s.translate(i,t.deckY+.795,a),e.add(`fittings`,s,{color:1789836,rough:.5})}var rc={w:.5,h:.33};function ic(e,t,n){let r=t.sheerY(0)+.045,i=W(.03,.035,.03,12);i.translate(0,r+.015,t.zAft+.03),e.add(`fittings`,i,zs);let a=W(.025,.025,.05,12);a.translate(0,r+.055,t.zAft+.03),e.add(`glow`,a,{color:16774108,rough:.2,pattern:0});let o=W(.03,.028,.012,12);o.translate(0,r+.086,t.zAft+.03),e.add(`fittings`,o,zs);let s=-(t.sheerX(.02)-.08),c=t.zAft+.14,l=r+1;e.add(`fittings`,G(Y(s,r-.02,c),Y(s,l,c),.014,8,.01),{color:15855592,rough:.3});let u=as(.02,8,6);u.translate(s,l+.015,c),e.add(`fittings`,u,{color:13148240,rough:.25,metal:1});let d=W(.022,.026,.06,10);d.translate(s,r+.01,c),e.add(`fittings`,d,Ls);let{w:f,h:p}=rc,m=[],h=[],g=[];for(let e=0;e<=6;e++)for(let t=0;t<=12;t++){let n=t/12,r=e/6;m.push(s,l-.03-p+r*p,c-n*f),h.push(n,r)}for(let e=0;e<6;e++)for(let t=0;t<12;t++){let n=e*13+t,r=n+1,i=n+12+2,a=n+12+1;g.push(n,r,i,n,i,a)}for(let t of[!1,!0]){let n=new N;n.setAttribute(`position`,new M(m,3)),n.setAttribute(`uv`,new M(h,2));let r=t?g.map((e,t)=>g[t-t%3+(2-t%3)]):g.slice();n.setIndex(r),n.computeVertexNormals(),hs(n,(e,t)=>[.7,0,2,h[t*2]]),e.add(`fittings`,n,{color:16777215})}n.flagPivot=Y(s,0,c)}var X=(e,t,n)=>new k(e,t,n),Z={wallT:.045,wsBottomY:1.48,wsTopY:2.24,roofUnderY:2.31,roofZ0:-.95,roofZ1:1.34,winBottom:1.56,winTop:2.12,dash:{zFace:.98,yKnee:1.08,zTop:1.16,yTop:1.4,zBack:1.41,halfW:1.1},helmX:-.55,seatZ:.22},ac={color:_s.stainless,rough:.22,metal:1},oc={color:1710877,rough:.55,metal:0},sc={color:15855851,rough:.35,metal:0},cc={color:10791083,rough:.55,metal:1},lc={color:2042426,rough:.6,metal:0};function uc(e,t){return e.houseFront-(t-Z.wsBottomY)*(.25/.76)}function dc(e,t,n){return js(e,t)-Math.max(0,n-1.15)*.04}function fc(e){return 2.375+.035*(1-(e/1.35)**2)}function pc(e,t){let n=e.length,r=mc(e)>0,i=[];for(let a=0;a<n;a++){let o=e[a],s=e[(a+1)%n],c=s[0]-o[0],l=s[1]-o[1],u=Math.hypot(c,l),d=l/u,f=-c/u;r||(d=-d,f=-f),i.push([o[0]+d*t,o[1]+f*t,c,l])}let a=[];for(let e=0;e<n;e++){let t=i[(e+n-1)%n],r=i[e],o=t[2]*r[3]-t[3]*r[2],s=((r[0]-t[0])*r[3]-(r[1]-t[1])*r[2])/o;a.push([t[0]+t[2]*s,t[1]+t[3]*s])}return a}function mc(e){let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t}function hc(e,t,n){_c(e,t),vc(e,t),bc(e,t),wc(e,t,n),Tc(e,t),Dc(e,t),kc(e,t,n)}function gc(e){let{winBottom:t,winTop:n}=Z,r=t=>uc(e,t)-.1;return[[[.3,t],[.78,t],[.78,n],[.3,n]],[[.84,t],[r(t),t],[r(n),n],[.84,n]]]}function _c(e,t){let{wallT:n,roofUnderY:r}=Z,i=t.houseBack,a=t.houseFront,o=[];for(let e=0;e<=8;e++){let n=B(i,a,e/8);o.push([n,t.sheerY(t.tAtSheerZ(n))])}o.push([a,Z.wsBottomY]),o.push([uc(t,r),r]),o.push([i,r]);let s=gc(t);for(let r of[1,-1]){let i=fs(o,s,(e,i,a)=>X(r*(dc(t,e,i)-a*n),i,e));hs(i,e=>Math.abs(e.x)<dc(t,e.z,e.y)-n*.5?[.5,0,2,0]:[.3,0,0,0]),e.add(`gelcoat`,i,{color:_s.gelcoat});for(let i of s){let a=pc(i,.024);e.add(`fittings`,fs(a,[pc(i,-.006)],(e,i,a)=>X(r*(dc(t,e,i)+.008-a*(n+.016)),i,e)),cc),e.add(`fittings`,fs(pc(i,-.005),[pc(i,-.014)],(e,i,a)=>X(r*(dc(t,e,i)+.004-a*(n+.008)),i,e)),{color:921360,rough:.8});let o=pc(i,.011);for(let i=0;i<o.length;i++){let a=o[i],s=o[(i+1)%o.length],c=Math.hypot(s[0]-a[0],s[1]-a[1]),l=Math.max(2,Math.round(c/.075));for(let i=0;i<l;i++){let o=B(a[0],s[0],(i+.5)/l),c=B(a[1],s[1],(i+.5)/l),u=r*(dc(t,o,c)+.008-(n+.016)-.001),d=W(.0045,.0045,.003,6);d.applyMatrix4(V(u,c,o,0,0,Math.PI/2)),e.add(`fittings`,d,{color:13225168,rough:.35,metal:1})}}}let a=.81,c=1.84,l=H(.02,.06,.025);l.translate(r*(dc(t,a,c)-n-.012),c,a),e.add(`fittings`,l,oc)}let c=t.tAtSheerZ(t.houseFront),l=js(t,t.houseFront),u=[];for(let e=0;e<=10;e++){let n=B(-l,l,e/10);u.push([n,ks(t,c,n)-.012])}u.push([l,Z.wsBottomY],[-l,Z.wsBottomY]);let d=fs(u,[],(e,n,r)=>X(e,n,t.houseFront-r*.04));hs(d,e=>e.z<t.houseFront-.02?[.5,0,2,0]:[.3,0,0,0]),e.add(`gelcoat`,d,{color:_s.gelcoat})}function vc(e,t){let{wsBottomY:n,roofUnderY:r}=Z,i=new k(0,.76,-.25).normalize(),a=new k(0,.25,.76).normalize(),o=X(0,n,t.houseFront),s=(r-n)/i.y,c=(e,t)=>o.clone().addScaledVector(i,t).setX(e),l=e=>{let n=c(0,e);return dc(t,n.z,n.y)},u=l(0),d=l(s),f=[[-u,0],[u,0],[d,s],[-d,s]],p=.07,m=.75,h=[[[-.36,p],[.36,p],[.36,m],[-.36,m]],[[.42,p],[l(p)-.09,p],[l(m)-.09,m],[.42,m]],[[-.42,p],[-.42,m],[-l(m)+.09,m],[-l(p)+.09,p]]];e.add(`gelcoat`,fs(f,h,(e,t,n)=>c(e,t).addScaledVector(a,-n*.05)),{color:_s.gelcoat,rough:.3});for(let t of h){let n=pc(t,.022);e.add(`fittings`,fs(n,[pc(t,-.006)],(e,t,n)=>c(e,t).addScaledVector(a,.008-n*.066)),cc)}for(let[t,n]of[[0,.25],[-.72,.2]]){let r=c(t,.1).addScaledVector(a,.012),o=i.clone().applyAxisAngle(a,n),s=G(r,r.clone().addScaledVector(o,.52),.006,5);e.add(`fittings`,s,oc),e.add(`fittings`,G(r.clone().addScaledVector(a,-.01),r.clone().addScaledVector(a,.012),.014,8),oc)}}function yc(e,t){let n=dc(e,Math.min(Math.max(t,e.houseBack),1.18),Z.roofUnderY)+.09,r=.22,i=Math.min(t-Z.roofZ0,Z.roofZ1-t);return i<r&&(n-=r-Math.sqrt(Math.max(0,r*r-(r-i)**2))),n}function bc(e,t){let n=Z.roofUnderY,r=[],i=[];for(let e=0;e<=22;e++){let t=e/22,n=.5-.5*Math.cos(Math.PI*t);i.push(B(Z.roofZ0,Z.roofZ1,B(t,n,.6)))}for(let e of[t.houseBack,t.houseFront])for(let t of[-.012,.012]){let n=e+t;n>Z.roofZ0+.02&&n<Z.roofZ1-.02&&i.push(n)}i.sort((e,t)=>e-t);for(let e of i){let i=yc(t,e),a=dc(t,Math.min(Math.max(e,t.houseBack),t.houseFront),n)-Z.wallT,o=[[0,n],[a*.5,n],[a-.01,n],[a+.01,n],[i-.03,n],[i-.008,n+.008],[i,n+.025],[i-.004,fc(i)-.012],[i-.02,fc(i)],[i*.75,fc(i*.75)],[i*.5,fc(i*.5)],[i*.25,fc(i*.25)],[0,fc(0)]],s=o.map(t=>X(t[0],t[1],e));for(let t=o.length-2;t>=1;t--)s.push(X(-o[t][0],o[t][1],e));r.push(s)}let a=r.length-1,o=ps(r,{closed:!0});xc(o,e=>X(e.x,e.y-2.345,0)),Sc(o,e=>[e.x,e.z]),hs(o,e=>e.y>n+.03?[.35,0,1,0]:[.35,0,e.z>t.houseBack&&e.z<t.houseFront&&Math.abs(e.x)<dc(t,Math.min(Math.max(e.z,t.houseBack),t.houseFront),n)-Z.wallT?3:0,0]),e.add(`gelcoat`,o,{color:_s.gelcoat}),e.add(`gelcoat`,ls(r[0],X(0,0,-1)),{color:_s.gelcoat,rough:.3}),e.add(`gelcoat`,ls(r[a],X(0,0,1)),{color:_s.gelcoat,rough:.3});for(let t of[1,-1]){let n=t*1.1,r=fc(1.1)+.07;e.add(`fittings`,G(X(n,r,-.7),X(n,r,.95),.013,8),ac);for(let t of[-.7,-.12,.45,.95])e.add(`fittings`,G(X(n,fc(1.1)-.01,t),X(n,r,t),.011,6),ac)}}function xc(e,t){let n=e.attributes.position,r=e.attributes.normal,i=0,a=X(0,0,0),o=X(0,0,0);for(let e=0;e<n.count;e++)a.fromBufferAttribute(n,e),o.fromBufferAttribute(r,e),i+=o.dot(t(a));if(i<0){let t=Array.from(e.index.array);for(let e=0;e<t.length;e+=3){let n=t[e+1];t[e+1]=t[e+2],t[e+2]=n}e.setIndex(t),e.computeVertexNormals()}}function Sc(e,t){let n=e.attributes.position,r=new Float32Array(n.count*2),i=X(0,0,0);for(let e=0;e<n.count;e++){i.fromBufferAttribute(n,e);let a=t(i);r[e*2]=a[0],r[e*2+1]=a[1]}e.setAttribute(`uv`,new M(r,2))}function Cc(){let e=Z.dash,t=new E(e.zFace,e.yKnee),n=new E(e.zTop,e.yTop),r=n.clone().sub(t).normalize();return{along:X(0,r.y,r.x),normal:X(0,r.x,-r.y),at:(e,r)=>X(e,B(t.y,n.y,r),B(t.x,n.x,r)),length:t.distanceTo(n),angle:Math.atan2(r.x,r.y)}}function wc(e,t,n){let r=Z.dash,i=[[r.zFace,t.deckY],[r.zFace,r.yKnee],[r.zTop,r.yTop],[r.zBack,r.yTop],[r.zBack,t.deckY]],a=[];for(let e=0;e<i.length;e++){let t=i[e],n=i[(e+1)%i.length];for(let e=0;e<6;e++)a.push([B(t[0],n[0],e/6),B(t[1],n[1],e/6)])}let o=(e,n)=>Math.min(r.halfW,t.halfBreadth(t.tAtSheerZ(e),Math.min(n,t.sheerY(t.tAtSheerZ(e))))-t.shell-.004),s=fs(a,[],(e,t,n)=>X((n?-1:1)*o(e,t),t,e));hs(s,()=>[.5,0,2,0]),e.add(`gelcoat`,s,{color:_s.gelcoat});let c=H(r.halfW*2-.01,.01,r.zBack-r.zTop);c.translate(0,r.yTop+.005,(r.zBack+r.zTop)/2),e.add(`gelcoat`,c,{color:2763823,rough:.85});let l=Cc(),u=H(r.halfW*2-.04,l.length-.02,.012);u.applyMatrix4(V(0,0,0,l.angle,0,0)),u.translate(...l.at(0,.5).addScaledVector(l.normal,.004).toArray()),e.add(`fittings`,u,{color:1908514,rough:.7,pattern:4});let d=H(r.halfW*2-.02,.03,.022);d.translate(0,r.yTop+.02,r.zTop+.011),e.add(`wood`,d,{rough:.3});for(let[t,n]of[[-.76,.72],[-.34,.72],[-.55,.9],[-.12,.5],[.02,.5]]){let r=l.at(t,n).addScaledVector(l.normal,.012),i=new j().makeBasis(X(-1,0,0),l.along,l.normal).setPosition(r),a=os(.043,.006,4,16);a.applyMatrix4(i),e.add(`fittings`,a,ac);let o=new En(.042,20);o.applyMatrix4(new j().makeBasis(X(-1,0,0),l.along,l.normal).setPosition(r.clone().addScaledVector(l.normal,.001))),e.add(`glow`,o,{color:16777215,rough:.2,pattern:3})}let f=l.at(.55,.45).addScaledVector(l.normal,.012),p=new j().makeBasis(X(-1,0,0),l.along,l.normal).setPosition(f),m=H(.34,.1,.008);m.applyMatrix4(p),e.add(`fittings`,m,{color:2961462,rough:.5,pattern:4});let h=H(.3,.014,.002);h.applyMatrix4(new j().makeBasis(X(-1,0,0),l.along,l.normal).setPosition(f.clone().addScaledVector(l.along,-.038).addScaledVector(l.normal,.005))),e.add(`fittings`,h,{color:16777215,rough:.5,pattern:8});for(let t=0;t<6;t++){let n=H(.03,.045,.015);n.applyMatrix4(new j().makeBasis(X(-1,0,0),l.along,l.normal).setPosition(f.clone().add(X(-.13+t*.052,0,0)).addScaledVector(l.normal,.008))),e.add(`fittings`,n,{color:1118740,rough:.4});let r=H(.008,.008,.004);r.applyMatrix4(new j().makeBasis(X(-1,0,0),l.along,l.normal).setPosition(f.clone().add(X(-.13+t*.052,0,0)).addScaledVector(l.along,.035).addScaledVector(l.normal,.006))),e.add(`glow`,r,{color:t%3==0?3407718:16733474,rough:.3,pattern:6})}let g=l.at(Z.helmX,.45),_=g.clone().addScaledVector(l.normal,.14);e.add(`fittings`,G(g.clone().addScaledVector(l.normal,-.01),_.clone().addScaledVector(l.normal,-.03),.02,10),ac);let v=W(.05,.055,.025,16);v.applyMatrix4(es(g.clone().addScaledVector(l.normal,.008),l.normal)),e.add(`fittings`,v,{color:2829616,rough:.5}),n.wheelCenter=_,n.wheelAxis=l.normal.clone().negate();let y=-.93,b=1.24,x=U(.1,.075,.15,.015,1);x.translate(y,r.yTop+.01+.0375,b),e.add(`fittings`,x,oc);let S=H(.085,.004,.13);S.translate(y,r.yTop+.01+.077,b),e.add(`fittings`,S,ac),n.throttlePivot=X(y,r.yTop+.09,b);let C=Z.helmX,ee=1.3,te=K([[0,0],[.07,0],[.072,.02],[.062,.045],[0,.045]],20);te.translate(C,r.yTop+.01,ee),e.add(`fittings`,te,oc);let w=W(.05,.05,.01,20);w.translate(C,r.yTop+.06,ee),e.add(`fittings`,w,{color:2894890,rough:.5});let T=H(.004,.02,.008);T.translate(C,r.yTop+.07,1.345),e.add(`fittings`,T,{color:13647914,rough:.5});let E=as(.058,20,8,0,Math.PI*2,0,Math.PI/2);E.translate(C,r.yTop+.053,ee),e.add(`glass`,E);for(let[t,n]of[[-.06,1],[.38,2]]){let i=.27,a=V(t,r.yTop+.01+i/2+.03,1.29,.3,0,0),o=U(.36,i,.07,.018,1);o.applyMatrix4(a),e.add(`fittings`,o,oc);let s=H(.1,.05,.08);s.translate(t,r.yTop+.035,1.3),e.add(`fittings`,s,oc);let c=new xn(.31,.21000000000000002);c.applyMatrix4(new j().makeRotationY(Math.PI)),c.applyMatrix4(V(0,.012,-.037)),c.applyMatrix4(a);let l=c.attributes.uv;for(let e=0;e<l.count;e++)l.setX(e,1-l.getX(e));e.add(`glow`,c,{color:16777215,rough:.15,pattern:n})}let D=1.02,O=Z.roofUnderY-.07,ne=U(.9,.13,.3,.02,1);ne.applyMatrix4(V(-.15,O,D,-.25,0,0)),e.add(`fittings`,ne,{color:2369066,rough:.6});let k=V(-.15,O,D,-.25,0,0),A=H(.2,.06,.02);A.applyMatrix4(new j().makeTranslation(-.18,0,-.155)),A.applyMatrix4(k),e.add(`fittings`,A,{color:1118740,rough:.4});let re=new xn(.09,.03);re.applyMatrix4(new j().makeRotationY(Math.PI)),re.applyMatrix4(new j().makeTranslation(-.2,.005,-.168)),re.applyMatrix4(k),e.add(`glow`,re,{color:8257434,rough:.2,pattern:6});for(let t of[-.06,.1,.26]){let n=W(.012,.012,.02,10);n.applyMatrix4(new j().makeRotationX(Math.PI/2)),n.applyMatrix4(new j().makeTranslation(t,0,-.16)),n.applyMatrix4(k),e.add(`fittings`,n,ac)}let ie=U(.05,.08,.03,.01,1);ie.translate(-.02,O-.2,.9),e.add(`fittings`,ie,oc),e.add(`fittings`,ss([X(-.05,O-.04,.87),X(-.08,O-.1,.88),X(-.04,O-.14,.89),X(-.02,O-.16,.9)],.004,16,4),oc);let ae=W(.08,.085,.012,20);ae.translate(0,Z.roofUnderY-.006,.42),e.add(`glow`,ae,{color:16770744,rough:.4,pattern:5});let oe=H(.5,.62,.01);oe.translate(.55,.72,r.zFace-.004),e.add(`fittings`,oe,{color:1184533,rough:.9});for(let[t,n,i,a]of[[.56,.03,.55,1.045],[.56,.03,.55,.395],[.03,.68,.285,.72],[.03,.68,.815,.72]]){let o=H(t,n,.022);o.translate(i,a,r.zFace-.011),e.add(`wood`,o,{rough:.3})}}function Tc(e,t){let n=Z.helmX,r=Z.seatZ,i=t.deckY,a=W(.18,.19,.012,20);a.translate(n,i+.006,r),e.add(`fittings`,a,ac),e.add(`fittings`,G(X(n,i,r),X(n,.92,r),.042,14),ac);let o=os(.17,.011,6,28);o.applyMatrix4(V(n,.62,r,Math.PI/2,0,0)),e.add(`fittings`,o,ac);for(let t=0;t<3;t++){let i=t*Math.PI*2/3+.5;e.add(`fittings`,G(X(n+Math.cos(i)*.04,.62,r+Math.sin(i)*.04),X(n+Math.cos(i)*.165,.62,r+Math.sin(i)*.165),.008,6),ac)}let s=U(.44,.045,.4,.015,1);s.translate(n,.94,r),e.add(`fittings`,s,{color:2829875,rough:.5});let c=U(.46,.085,.42,.035,1);c.translate(n,1,r),e.add(`fittings`,c,lc);let l=U(.44,.3,.075,.03,1);l.applyMatrix4(V(n,1.22,r-.2,-.17,0,0)),e.add(`fittings`,l,lc),e.add(`fittings`,G(X(n,.96,r-.17),X(n,1.12,r-.2),.018,8),ac);let u=U(.42,.4,.75,.02,1);u.translate(.86,i+.2,.45),e.add(`gelcoat`,u,{color:_s.gelcoat,rough:.35});let d=U(.42,.07,.73,.03,1);d.translate(.86,i+.435,.45),e.add(`fittings`,d,lc)}function Ec(e,t,n,r){return t*(dc(e,n,r)-Z.wallT)}function Dc(e,t){let n=Z.dash,r=t.deckY,i=Z.roofUnderY,a=e=>Math.min(js(t,e)-Z.wallT,t.halfBreadth(t.tAtSheerZ(e),r)-t.shell)-.015,o=[],s=t.houseBack-.02,c=n.zFace-.005;for(let e=0;e<=6;e++){let t=B(s,c,e/6);o.push([t,-a(t)])}for(let e=6;e>=0;e--){let t=B(s,c,e/6);o.push([t,a(t)])}let l=fs(o,[],(e,t,n)=>X(t,r+.009-n*.009,e),{back:!1});e.add(`wood`,l,{rough:.5,pattern:2});for(let n of[-.22,.26,.74]){let r=H(.045,.016,2*(dc(t,n,i)-Z.wallT)-.02);r.applyMatrix4(V(0,i-.008,n,0,Math.PI/2,0)),e.add(`wood`,r,{rough:.35})}let u=i-.06;e.add(`wood`,G(X(-.32,u,-.2),X(-.32,u,.9),.016,10),{rough:.35});for(let t of[-.12,.35,.82])e.add(`fittings`,G(X(-.32,u,t),X(-.32,i-.004,t),.011,8),ac);for(let t of[-.3,.35,.95]){let n=H(.36,.012,.03);n.translate(.64,i-.08,t),e.add(`fittings`,n,oc);for(let n of[.48,.8])e.add(`fittings`,G(X(n,i-.08,t),X(n,i-.002,t),.005,6),ac)}for(let[t,n]of[.54,.64,.74].entries()){let r=i-.066,a=-.42+t*.05;e.add(`fittings`,G(X(n,r,a),X(n,r,1.12),.007,6,.0025),{color:[1776670,2767442,4857626][t],rough:.3}),e.add(`fittings`,G(X(n,r,a),X(n,r,a+.24),.013,8),{color:11831900,rough:.85});let o=W(.034,.034,.03,12);o.applyMatrix4(V(n,r-.045,a+.3,0,0,Math.PI/2)),e.add(`fittings`,o,{color:[9080209,12095552,2829616][t],rough:.3,metal:1}),e.add(`fittings`,G(X(n,r-.012,a+.3),X(n,r-.03,a+.3),.004,5),{color:2829616,rough:.4})}{let n=.56,r=1.33,i=Ec(t,1,n,r),a=H(.014,.22,.34);a.translate(i-.007,r,n),e.add(`fittings`,a,{color:3816770,rough:.5,pattern:4});for(let t=0;t<2;t++){let r=1.375-t*.1,a=H(.002,.014,.3);a.translate(i-.015,r+.035,n),e.add(`fittings`,a,{color:16777215,rough:.5,pattern:8});for(let n=0;n<8;n++){let a=H(.016,.034,.02);a.translate(i-.021,r,.42500000000000004+n*.0386),e.add(`fittings`,a,{color:1184532,rough:.4});let o=H(.012,.012,.008);o.translate(i-.034,r+((n*7+t*3)%5==0?-.007:.007),.42500000000000004+n*.0386),e.add(`fittings`,o,{color:(n*7+t*3)%5==0?11545122:1974049,rough:.4})}}}let d=(n,r,i,a)=>{let o=Ec(t,1,n,r);e.add(`fittings`,G(X(o,r+.02,n),X(o-.05,r+.04,n),.006,6),ac);let s=K([[.17,0],[.2,.03],[.2,.3],[.21,.5],[.2,.56],[.12,.62],[.05,.66],[.001,.665]].map(([e,t])=>[e*a,t*a]),20);s.applyMatrix4(V(o-.06,r-.66*a,n,0,0,0,.3,1,1)),e.add(`fittings`,s,{color:i,rough:.6,pattern:9});for(let t of[-1,1]){let s=ss([X(o-.07,r-.12*a,n+t*.17*a),X(o-.1,r-.3*a,n+t*.2*a),X(o-.11,r-.52*a,n+t*.16*a)],.045*a,10,8);e.add(`fittings`,s,{color:i,rough:.6,pattern:9})}let c=as(.1*a,12,8,0,Math.PI*2,0,Math.PI*.6);c.applyMatrix4(V(o-.04,r-.03,n,.5,0,0,.5,.8,1)),e.add(`fittings`,c,{color:new De(i).multiplyScalar(.85).getHex(),rough:.6,pattern:9})};d(-.12,1.92,14723100,1),d(.14,1.9,14832410,.8);{let n=-.18,i=r+.2,a=Ec(t,-1,n,.8),o=a+.075,s=K([[0,0],[.058,0],[.062,.02],[.062,.3],[.05,.35],[.018,.37],[0,.37]],18);s.translate(o,i,n),e.add(`fittings`,s,{color:11736335,rough:.35});let c=H(.03,.05,.05);c.translate(o,i+.39,n),e.add(`fittings`,c,{color:1710618,rough:.4}),e.add(`fittings`,G(X(o,i+.41,n),X(o+.02,i+.42,-.09),.007,6),{color:9211795,rough:.3,metal:1}),e.add(`fittings`,ss([X(o,i+.38,-.16),X(o+.03,i+.3,-.10999999999999999),X(o+.05,i+.15,-.12),X(o+.06,i+.08,-.15)],.008,12,5),{color:1315860,rough:.6});for(let t of[.12,.26]){let r=os(.064,.004,4,20);r.applyMatrix4(V(o,i+t,n,Math.PI/2,0,0)),e.add(`fittings`,r,ac)}let l=H(.006,.3,.07);l.translate(a+.003,i+.19,n),e.add(`fittings`,l,ac);let u=W(.0625,.0625,.1,18,1,!0,-.9,1.8);u.translate(o,i+.19,n),e.add(`fittings`,u,{color:16777215,rough:.5,pattern:8})}let f=(n,r,i,a,o,s,c)=>{let l=new xn(a,o);l.applyMatrix4(V(0,0,0,0,n>0?-Math.PI/2:Math.PI/2,0)),l.applyMatrix4(new j().makeRotationX(s)),l.translate(0,i,r);let u=l.getAttribute(`position`);for(let e=0;e<u.count;e++)u.setX(e,Ec(t,n,u.getZ(e),u.getY(e))-n*.012);u.needsUpdate=!0,l.computeVertexNormals(),e.add(`fittings`,l,c)};f(-1,.02,1.47,.1,.13,.06,{color:16777215,rough:.3,pattern:7,anim:.15}),f(-1,.15,1.42,.12,.09,-.1,{color:16777215,rough:.3,pattern:7,anim:.7}),f(-1,.36,1.36,.19,.25,.02,{color:16777215,rough:.9,pattern:5});for(let[e,t]of[[-.09,.12],[.09,.12]])f(-1,.36+e,1.36+t,.05,.018,.5,{color:14208936,rough:.8});{let n=.85,r=1.3,i=Ec(t,-1,n,r)+.035;e.add(`fittings`,G(X(i,r,.75),X(i,r,.95),.02,12),{color:15909403,rough:.45}),e.add(`fittings`,G(X(i,r,.95),X(i,r,.98),.026,12),{color:1710618,rough:.4});for(let t of[-.06,.05]){let a=os(.023,.003,4,12,Math.PI*1.3);a.applyMatrix4(V(i,r,n+t,0,Math.PI/2,-.65)),e.add(`fittings`,a,oc)}}{let t=n.yTop+.01,r=V(.74,t+.004,1.26,0,.18,0),i=H(.23,.005,.31);i.applyMatrix4(r),e.add(`fittings`,i,{color:7031339,rough:.7});let a=new xn(.21,.28);a.applyMatrix4(V(0,.0035,.012,-Math.PI/2,0,0)),a.applyMatrix4(r),e.add(`fittings`,a,{color:16777215,rough:.9,pattern:5});let o=H(.08,.014,.03);o.applyMatrix4(V(0,.008,.14)),o.applyMatrix4(r),e.add(`fittings`,o,ac);let s=-.76,c=1.34,l=os(.05,.006,6,18);l.applyMatrix4(V(s,t+.035,c,Math.PI/2,0,0)),e.add(`fittings`,l,oc);let u=W(.042,.038,.095,18,1,!0);u.translate(s,t+.048,c),e.add(`fittings`,u,{color:2050618,rough:.25});let d=W(.039,.036,.09,18,1,!0);d.translate(s,t+.05,c),Oc(d),e.add(`fittings`,d,{color:15328472,rough:.25});let f=new En(.039,18);f.applyMatrix4(V(s,t+.082,c,-Math.PI/2,0,0)),e.add(`fittings`,f,{color:2758155,rough:.1});let p=new En(.038,18);p.applyMatrix4(V(s,t+5e-4,c,Math.PI/2,0,0)),e.add(`fittings`,p,{color:2050618,rough:.4});let m=os(.026,.006,6,12,Math.PI);m.applyMatrix4(V(-.802,t+.048,c,0,0,Math.PI/2)),e.add(`fittings`,m,{color:2050618,rough:.25})}{let t=r+.47;for(let[n,r]of[0,.05].entries()){let i=U(.34,.05,.4,.02,1);i.applyMatrix4(V(.86,t+.025+r,.28+n*.02,0,.12*n-.05,0)),e.add(`fittings`,i,{color:14832410,rough:.6,pattern:9});for(let i of[-.08,.08]){let a=H(.345,.052,.025);a.applyMatrix4(V(.86,t+.025+r,.28+n*.02+i,0,.12*n-.05,0)),e.add(`fittings`,a,{color:1381653,rough:.7})}}let n=new xn(.3,.22);n.applyMatrix4(V(.85,t+.002,.64,-Math.PI/2,0,.3)),e.add(`fittings`,n,{color:16777215,rough:.85,pattern:6});for(let t=0;t<5;t++){let n=os(.15-t*.004,.011,6,28);n.applyMatrix4(V(.62+t*.004,r+.02+t*.02,-.14+t*.006,Math.PI/2+t%2*.06,0,0));let i=n.attributes.uv;for(let e=0;e<i.count;e++)i.setXY(e,i.getX(e)*.94,i.getY(e));e.add(`fittings`,n,{color:2906764,rough:.8,pattern:1})}}}function Oc(e){let t=Array.from(e.index.array);for(let e=0;e<t.length;e+=3){let n=t[e+1];t[e+1]=t[e+2],t[e+2]=n}e.setIndex(t);let n=e.attributes.normal;for(let e=0;e<n.count;e++)n.setXYZ(e,-n.getX(e),-n.getY(e),-n.getZ(e))}function kc(e,t,n){let r=fc(0),i=-.5,a=H(.18,.025,.18);a.translate(0,r+.005,i),e.add(`fittings`,a,sc),e.add(`fittings`,G(X(0,r,i),X(0,3.9,i),.042,14,.03),sc);let o=H(.1,.035,.34);o.translate(0,3,-.31),e.add(`fittings`,o,sc);let s=H(.34,.015,.34);s.translate(0,3.02,-.2),e.add(`fittings`,s,sc),e.add(`fittings`,G(X(0,3,-.46),X(0,2.82,-.49),.012,6),sc);let c=K([[0,0],[.285,0],[.3,.018],[.3,.095],[.29,.14],[.245,.188],[.16,.222],[.07,.234],[0,.236]],24);c.translate(0,3.028,-.2),e.add(`fittings`,c,{color:15987438,rough:.4});let l=W(.302,.302,.02,24,1,!0);l.translate(0,3.05,-.2),e.add(`fittings`,l,{color:3816770,rough:.5});let u=3.45,d=H(.78,.03,.045);d.translate(0,3.4000000000000004,i),e.add(`fittings`,d,sc);for(let t of[1,-1]){let n=t*.4,r=H(.055,.07,.11);r.translate(n,u,-.48),e.add(`fittings`,r,oc);let i=H(.014,.05,.085);i.translate(n+t*.033,u,-.47),e.add(`glow`,i,{color:t>0?16718350:1376090,rough:.2,pattern:0});let a=H(.004,.07,.12);a.translate(n-t*.03,u,-.48),e.add(`fittings`,a,oc)}let f=W(.036,.036,.03,12);f.translate(0,3.915,i),e.add(`fittings`,f,oc);let p=W(.03,.03,.065,12);p.translate(0,3.962,i),e.add(`glow`,p,{color:16774108,rough:.2,pattern:0});let m=W(.034,.038,.016,12);m.translate(0,4.003,i),e.add(`fittings`,m,oc);for(let t of[1,-1]){let n=t*1.02,r=-.78,i=fc(1.02),a=U(.06,.07,.06,.01,1);a.translate(n,i+.035,r),e.add(`fittings`,a,ac);let o=t>0?2.4:1.2,s=W(.005,.013,o,8,10);s.translate(n,i+.07+o/2,r),hs(s,e=>[.3,0,3,Math.max(0,(e.y-i-.07)/o)]),e.add(`fittings`,s,{color:16053489})}let h=.8,g=U(.26,.28,.3,.03,1);g.translate(0,r+.14,h),e.add(`fittings`,g,{color:15987438,rough:.4}),n.radarPivot=X(0,r+.3,h);let _=.42,v=1.05,y=fc(.42);e.add(`fittings`,G(X(_,y,v),X(_,y+.1,v),.03,10),oc);let b=W(.065,.06,.15,16);b.applyMatrix4(V(_,y+.17,v,Math.PI/2,0,0)),e.add(`fittings`,b,ac);let x=new En(.058,16);x.translate(_,y+.17,1.1255),e.add(`glow`,x,{color:16773590,rough:.2,pattern:4});let S=K([[0,0],[.018,0],[.016,.1],[.024,.17],[.05,.22],[.046,.222],[0,.2]],16);S.applyMatrix4(V(-.42,fc(.42)+.07,.93,Math.PI/2,0,0)),e.add(`fittings`,S,ac),e.add(`fittings`,G(X(-.42,fc(.42),v),X(-.42,fc(.42)+.07,v),.012,6),ac);let C=.62,ee=-.72,te=H(.12,.03,.12);te.translate(C,fc(C)+.015,ee),e.add(`fittings`,te,ac);for(let[t,n]of Bs())t.translate(C,fc(C)+.03,ee),e.add(`fittings`,t,n);for(let t of[1,-1]){let n=U(.13,.07,.08,.01,1);n.translate(t*.55,Z.roofUnderY-.035,Z.roofZ0+.14),e.add(`fittings`,n,oc);let r=new xn(.11,.06);r.applyMatrix4(V(t*.55,Z.roofUnderY-.071,Z.roofZ0+.14,Math.PI/2+.35,0,0)),e.add(`glow`,r,{color:16773590,rough:.2,pattern:4})}let w=dc(t,-.02,1.72)+.05,T=os(.235,.05,8,24);T.applyMatrix4(V(w,1.72,-.02,0,Math.PI/2,0)),ms(T,e=>{let t=Math.atan2(e.y-1.72,e.z+.02);return Math.abs((t/(Math.PI/2)%1+1)%1-.5)>.4?15921386:15882770}),e.add(`fittings`,T,{rough:.6});let E=H(.03,.05,.08);E.translate(w-.03,1.98,-.02),e.add(`fittings`,E,ac)}function Ac(){let e=[],t={rough:.3,metal:0};e.push(ns(os(.2,.017,8,40),{...t,color:15251608}));for(let n=0;n<6;n++){let r=n*Math.PI/3+Math.PI/6,i=X(Math.cos(r),Math.sin(r),0),a=W(.009,.013,.15000000000000002,8);a.applyMatrix4(es(i.clone().multiplyScalar(.125),i)),e.push(ns(a,{...t,color:15251608}));let o=K([[0,0],[.011,0],[.013,.02],[.017,.045],[.012,.06],[.01,.07],[.015,.078],[0,.086]],8);o.applyMatrix4(es(i.clone().multiplyScalar(.195),i)),e.push(ns(o,{...t,color:15251608}))}let n=K([[0,-.03],[.05,-.03],[.058,-.012],[.058,.012],[.05,.028],[0,.03]],20);n.applyMatrix4(new j().makeRotationX(Math.PI/2)),e.push(ns(n,{...t,color:15251608}));let r=as(.032,16,6,0,Math.PI*2,0,Math.PI/2);return r.applyMatrix4(new j().makeRotationX(-Math.PI/2)),r.translate(0,0,-.028),e.push(ns(r,{color:13148240,rough:.25,metal:1,pattern:1})),is(e)}function jc(){let e=[];e.push(ns(G(X(0,-.01,0),X(0,.15,.015),.008,8),ac));let t=as(.022,14,10);t.scale(1,1.15,1),t.translate(0,.165,.016),e.push(ns(t,oc));let n=W(.02,.02,.05,12);return n.applyMatrix4(new j().makeRotationZ(Math.PI/2)),e.push(ns(n,ac)),is(e)}function Mc(){let e=[];e.push(ns(W(.05,.06,.06,14),{color:15987438,rough:.4}));let t=U(1.05,.12,.1,.035,2);t.translate(0,.09,0),e.push(ns(t,{color:15987438,rough:.4}));let n=H(.95,.028,.004);return n.translate(0,.09,.051),e.push(ns(n,{color:2895669,rough:.5})),is(e)}var Nc={DROPLET:0,MIST:1,LIGAMENT:2,SPRAY:3,SHEET:4},Pc={tau:[3,.35,5,1.8,2.5],grav:[Qr,.3,Qr,8.5,Qr],turb:[0,.5,0,.3,.1],grow:[0,.22,0,.3,.7],dies:[1,0,1,1,1],deposit:[1,0,3,4,2],stretch:[1/40,0,1/40,1/30,1/60],alpha:[.55,.06,.8,.66,.22],fadeIn:[.02,.2,.02,.12,.02],fadeOut:[.8,.45,.8,.7,.5]},Fc=e=>{let t=String(e);return/[.e]/.test(t)?t:t+`.0`},Ic=(e,t)=>`sprayByKind( ${e}, ${t.map(Fc).join(`, `)} )`,Lc=32,Rc=new ar({name:`sprayCommon`,deps:[Pr],code:`
const SPRAY_DROPLET: f32 = 0.0;
const SPRAY_MIST: f32 = 1.0;
const SPRAY_LIGAMENT: f32 = 2.0;
const SPRAY_SPRAY: f32 = 3.0;
const SPRAY_SHEET: f32 = 4.0;

// PCG hash of a uint -> [0, 1)
fn sprayHash( seed: u32 ) -> f32 {
	let state = seed * 747796405u + 2891336453u;
	let word = ( ( state >> ( ( state >> 28u ) + 4u ) ) ^ state ) * 277803737u;
	return f32( ( word >> 22u ) ^ word ) * ( 1.0 / 4294967296.0 );
}

// select a per-kind constant
fn sprayByKind( kind: f32, a: f32, b: f32, c: f32, d: f32, e: f32 ) -> f32 {
	return select( select( select( select( e, d, kind < 3.5 ), c, kind < 2.5 ), b, kind < 1.5 ), a, kind < 0.5 );
}

// Henyey-Greenstein phase (1/sr)
fn sprayPhaseHG( cosT: f32, g: f32 ) -> f32 {
	let g2 = g * g;
	return ( ( 1.0 - g2 ) / ( 4.0 * PI ) ) / pow( max( 1.0 + g2 - 2.0 * g * cosT, 1e-4 ), 1.5 );
}
`}),zc=class{constructor(e,{query:t,terrain:n,sceneCopy:r,clouds:i=null,gpuCapacity:a=32768,cpuCapacity:o=8192}){this.renderer=e,this.query=t,this.terrain=n,this.clouds=i,this.shoreSim=null,this.waveShadow=null,this.NG=a,this.NC=o,this.N=a+o;let s=this.N;this.pos=new Xn({label:`sprayPos`,count:s,type:`vec4f`}),this.vel=new Xn({label:`sprayVel`,count:s,type:`vec4f`}),this.info=new Xn({label:`sprayInfo`,count:s,type:`vec4f`}),this.head=new Xn({label:`sprayHead`,count:1,type:`u32`}),this.reqData=new Float32Array(512),this.reqBuffer=new Xn({label:`sprayReq`,count:128,type:`vec4f`}),this.nReq=0,this.nReqParticles=0,this.cpuHead=0,this._frame=0,this.simParams=new tr(`SprayParams`,{frameSeed:[`u32`,0],cpuStart:[`u32`,0],cpuCount:[`u32`,0],reqCount:[`u32`,0],bodyMat:[`mat4x4f`,new j],bodyInv:[`mat4x4f`,new j],bodyVel:[`vec3f`,new k],bodyOn:[`f32`,0],bodyHull:[`vec4f`,new A(0,0,1,0)],bodyHullWL:[`vec4f`,new A(0,1,0,0)],bodySheer:[`vec4f`,new A(0,0,-1,0)],bodyBoxMin:[`vec3f`,new k],bodyBoxMax:[`vec3f`,new k]},{label:`spray params`});let c=this.simParams.fields;this.cpuStart=c.cpuStart,this.cpuCount=c.cpuCount,this.reqCount=c.reqCount,this.frameSeed=c.frameSeed,this.body={on:c.bodyOn,mat:c.bodyMat,inv:c.bodyInv,vel:c.bodyVel,hull:c.bodyHull,hullWL:c.bodyHullWL,sheer:c.bodySheer,boxMin:c.bodyBoxMin,boxMax:c.bodyBoxMax},this.module=new ar({name:`spray`,deps:[Rc],uniforms:this.simParams,uniformName:`sprayParams`,bindings:{sprayPos:{storage:this.pos,access:`read_write`},sprayVel:{storage:this.vel,access:`read_write`},sprayInfo:{storage:this.info,access:`read_write`},sprayHead:{storage:this.head,access:`read_write`,wgslType:`array<atomic<u32>>`}},code:`
const SPRAY_NG: u32 = ${this.NG}u;
const SPRAY_NC: u32 = ${this.NC}u;
const SPRAY_N: u32 = ${this.N}u;

// Reserve n ring slots of the GPU part; returns the base (pass it to spraySlot)
fn sprayReserve( n: u32 ) -> u32 { return atomicAdd( &sprayHead[ 0 ], n ); }
fn spraySlot( base: u32, i: u32 ) -> u32 { return ( base + i ) & ( SPRAY_NG - 1u ); }

fn sprayWrite( slot: u32, p: vec3f, v: vec3f, size: f32, kind: f32, life: f32, seed: f32 ) {
	sprayPos[ slot ] = vec4f( p, 0.0 );
	sprayVel[ slot ] = vec4f( v, size );
	sprayInfo[ slot ] = vec4f( kind, life, p.y, seed );
}

fn sprayRand( a: u32, b: u32 ) -> f32 {
	return sprayHash( a + b * 1664525u + sprayParams.frameSeed * 2654435761u );
}
`}),this.updateKernel=null,this._buildMesh(r)}emit(e,t,n,r=.04,i=Nc.DROPLET,a={}){if(this.nReq>=Lc||n<=0||(n=Math.min(Math.round(n),this.NC-this.nReqParticles),n<=0))return;let{spread:o=.6,jitter:s=.05,life:c=i===Nc.MIST?2.5:1.6,to:l=null,sizeJitter:u=.5}=a,d=l||e,f=this.reqData,p=this.nReq*16;this.nReqParticles+=n,f[p]=e.x,f[p+1]=e.y,f[p+2]=e.z,f[p+3]=this.nReqParticles,f[p+4]=d.x,f[p+5]=d.y,f[p+6]=d.z,f[p+7]=r,f[p+8]=t.x,f[p+9]=t.y,f[p+10]=t.z,f[p+11]=i,f[p+12]=o,f[p+13]=s,f[p+14]=c,f[p+15]=u,this.nReq++}emitAlongPoints(e,t,n,r=.04,i=Nc.DROPLET,a={}){let o=Object.assign(this._segOpts||={},a);for(let a=0;a+1<e.length;a++)o.to=e[a+1],this.emit(e[a],Array.isArray(t)?t[a]:t,n,r,i,o);o.to=null}setBodyShape({zAft:e,zShoulder:t,zStem:n,halfBeam:r,wlShoulder:i,wlStem:a,wlHalfBeam:o,ySheerAft:s,ySheerStem:c,yBottom:l,boxMin:u,boxMax:d}){let f=this.body;f.hull.value.set(e,t,n,r),f.hullWL.value.set(i,a,o,0),f.sheer.value.set(s,c,l,0),f.boxMin.value.copy(u),f.boxMax.value.copy(d)}setBody(e,t){let n=this.body;n.on.value=+!!e,e&&(n.mat.value.copy(e),n.inv.value.copy(e).invert(),n.vel.value.copy(t))}_hooks(){if(this._hookModule)return this._hookModule;let e=[],t=``;return this.clouds&&this.clouds.module?(e.push(this.clouds.module),t+=`fn sprayCloudShadow( xz: vec2f ) -> f32 { return cloudsShadow( xz ); }
`):t+=`fn sprayCloudShadow( xz: vec2f ) -> f32 { return 1.0; }
`,this.waveShadow?(e.push(this.waveShadow.module||this.waveShadow),t+=`fn sprayWaveShadow( p: vec3f, tag: f32 ) -> f32 { return breakersSprayShadow( p, tag ); }
`):t+=`fn sprayWaveShadow( p: vec3f, tag: f32 ) -> f32 { return 1.0; }
`,this._hookModule=new ar({name:`sprayHooks`,deps:e,code:t}),this._hookModule}_buildUpdate(){let e=this.NG,t=this.NC,n=this.shoreSim,r=n&&n.depositModule,i=[this.module,this.query.module,this.terrain.module];r&&i.push(r),this.updateKernel=new Li({label:`Spray Update`,modules:i,bindings:{sprayReq:{storage:this.reqBuffer,access:`read`}},workgroupSize:[64,1,1],code:`
// Push a particle out of the body (hull or box) through the nearest face; the velocity into it
// (relative to the body) is removed and the rest damped (the water runs off as a film); drops
// that hit it die soon after.
fn sprayCollideBody( p: ptr<function, vec3f>, v: ptr<function, vec3f>, age: f32, life: ptr<function, f32>, isMist: bool ) {
	if ( sprayParams.bodyOn < 0.5 ) { return; }
	var q = ( sprayParams.bodyInv * vec4f( *p, 1.0 ) ).xyz;
	let H = sprayParams.bodyHull; let W = sprayParams.bodyHullWL; let S = sprayParams.bodySheer;
	// hull: the outline at this height (waterline -> sheer), half breadth at q.z (elliptic bow)
	let sheer = mix( S.x, S.y, sat( ( q.z - H.x ) / max( H.z - H.x, 0.01 ) ) );
	let fh = sat( q.y / max( sheer, 0.1 ) );
	let zSh = mix( W.x, H.y, fh ); let zSt = mix( W.y, H.z, fh ); let HB = mix( W.z, H.w, fh );
	let bowL = max( zSt - zSh, 0.01 );
	let e = sat( ( q.z - zSh ) / bowL );
	let c = sqrt( max( 1.0 - e * e, 0.02 ) );
	let hb = HB * c;
	let inHull = q.z > H.x && q.z < zSt && abs( q.x ) < hb && q.y < sheer && q.y > S.z;
	let b0 = sprayParams.bodyBoxMin; let b1 = sprayParams.bodyBoxMax;
	let inBox = q.x > b0.x && q.x < b1.x && q.y > b0.y && q.y < b1.y && q.z > b0.z && q.z < b1.z;
	if ( inHull || inBox ) {
		var n = vec3f( 0.0, 1.0, 0.0 );
		if ( inHull ) {
			let sx = select( - 1.0, 1.0, q.x > 0.0 );
			if ( hb - abs( q.x ) < sheer - q.y ) {
				// through the side; on the bow the side faces forward too (- d hb / dz)
				n = normalize( vec3f( sx, 0.0, HB * e / ( c * bowL ) ) );
				q.x = sx * ( hb + 0.02 );
			} else {
				q.y = sheer + 0.02;
			}
		} else {
			let dx = min( q.x - b0.x, b1.x - q.x );
			let dz = min( q.z - b0.z, b1.z - q.z );
			let dy = b1.y - q.y;
			if ( dy < dx && dy < dz ) {
				q.y = b1.y + 0.02;
			} else if ( dx < dz ) {
				let right = q.x > ( b0.x + b1.x ) * 0.5;
				n = vec3f( select( - 1.0, 1.0, right ), 0.0, 0.0 );
				q.x = select( b0.x - 0.02, b1.x + 0.02, right );
			} else {
				let front = q.z > ( b0.z + b1.z ) * 0.5;
				n = vec3f( 0.0, 0.0, select( - 1.0, 1.0, front ) );
				q.z = select( b0.z - 0.02, b1.z + 0.02, front );
			}
		}
		let nw = normalize( ( sprayParams.bodyMat * vec4f( n, 0.0 ) ).xyz );
		var vr = *v - sprayParams.bodyVel;
		let vn = dot( vr, nw );
		if ( vn < 0.0 ) { vr -= nw * vn; }
		*v = sprayParams.bodyVel + vr * 0.5;
		*p = ( sprayParams.bodyMat * vec4f( q, 1.0 ) ).xyz;
		// water that hits it wets it and runs off (gone); mist flows around it and settles
		*life = min( *life, select( age, age + 0.25, isMist ) );
	}
}

@compute @workgroup_size( WG_X, 1, 1 )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let i = gid.x;
	if ( i >= SPRAY_N ) { return; }

	// ---- CPU-owned slots: spawn from this frame's requests
	if ( i >= ${e}u ) {
		let k = ( i - ${e}u + ${t}u - sprayParams.cpuStart ) % ${t}u;
		if ( k < sprayParams.cpuCount ) {
			var r = 0u;
			for ( var j = 0u; j < sprayParams.reqCount; j++ ) {
				r = j;
				if ( f32( k ) < sprayReq[ j * 4u ].w ) { break; }
			}
			let r0 = sprayReq[ r * 4u ];
			let r1 = sprayReq[ r * 4u + 1u ];
			let r2 = sprayReq[ r * 4u + 2u ];
			let r3 = sprayReq[ r * 4u + 3u ];
			let h0 = sprayRand( i, 11u ); let h1 = sprayRand( i, 12u ); let h2 = sprayRand( i, 13u );
			let h3 = sprayRand( i, 14u ); let h4 = sprayRand( i, 15u ); let h5 = sprayRand( i, 16u );
			let h6 = sprayRand( i, 17u );
			let along = mix( r0.xyz, r1.xyz, h0 );
			let jit = vec3f( h1 - 0.5, h2 - 0.5, h3 - 0.5 ) * ( r3.y * 2.0 );
			let vj = vec3f( h4 - 0.5, h5 - 0.5, h6 - 0.5 ) * ( r3.x * 2.0 );
			let size = r1.w * ( 1.0 + ( h2 - 0.5 ) * r3.w );
			let life = r3.z * ( h3 * 0.5 + 0.75 );
			sprayWrite( i, along + jit, r2.xyz + vj, size, r2.w, life, h5 );
		}
	}

	// ---- integrate live particles
	let P = sprayPos[ i ];
	let Vv = sprayVel[ i ];
	let info = sprayInfo[ i ];
	if ( info.y > 0.0 ) {
		let dt = frame.dt;
		var p = P.xyz;
		var v = Vv.xyz;
		let age = P.w + dt;
		let kind = info.x;

		// wind near the surface (~70% of the 10 m wind), gusty
		let gust = sin( frame.time * 0.7 + p.x * 0.05 ) * 0.25 + 0.85;
		let wind = vec3f( frame.windDir.x, 0.0, frame.windDir.y ) * ( frame.windSpeed * 0.7 * gust );
		// drag toward the wind: small drops follow the air, mist drifts with it
		// mist first keeps moving with the air the wave pushes ahead of it, then joins the wind
		let isMist = kind > 0.5 && kind < 1.5;
		let tau = ${Ic(`kind`,Pc.tau)} * select( 1.0, exp( age * - 1.2 ) * 4.0 + 1.0, isMist );
		let grav = ${Ic(`kind`,Pc.grav)};
		let turb = vec3f(
			sin( age * 2.1 + fract( info.w ) * 40.0 ),
			sin( age * 1.7 + fract( info.w ) * 17.0 ) * 0.5,
			cos( age * 1.9 + fract( info.w ) * 29.0 ) ) * ${Ic(`kind`,Pc.turb)};
		v += ( ( wind - v ) / tau + turb ) * dt;
		v.y -= grav * dt;
		p += v * dt;

		var life = info.y;
		sprayCollideBody( &p, &v, age, &life, isMist );

		// water surface and ground below
		let hw = waterQueryHeightAtXZ( p.xz );
		let ground = terrainHeightAt( p.xz );
		let top = max( hw, ground );

		// drops die in the water / on the sand; mist and foam skim over it
		if ( p.y < top && v.y < 0.0 && age > 0.04 ) {
			if ( ${Ic(`kind`,Pc.dies)} > 0.5 ) {
				life = 0.0;
${r?`				// fell into the water (not onto the sand): its bubbles add to the foam there
				if ( hw > ground + 0.02 ) {
					shoreSimDepositAt( p.xz, u32( ${Ic(`kind`,Pc.deposit)} ) );
				}
`:``}			} else {
				p.y = top + 0.02;
				v.y = max( v.y, 0.0 );
				v = vec3f( v.x * 0.95, v.y, v.z * 0.95 );
			}
		}

		if ( age > life ) { life = 0.0; }

		// mist and spray clouds grow as they dilute
		let size = Vv.w * ( 1.0 + dt * ${Ic(`kind`,Pc.grow)} );
		sprayPos[ i ] = vec4f( p, age );
		sprayVel[ i ] = vec4f( v, size );
		sprayInfo[ i ] = vec4f( info.x, life, hw, info.w );
	}
}
`})}update(){this.updateKernel||this._buildUpdate();let e=this.nReqParticles;this.cpuStart.value=this.cpuHead,this.cpuCount.value=e,this.reqCount.value=this.nReq,this.cpuHead=(this.cpuHead+e)%this.NC,this.nReq>0&&this.reqBuffer.write(this.reqData.subarray(0,this.nReq*16)),this.frameSeed.value=++this._frame>>>0,this.updateKernel.dispatch(Math.ceil(this.N/64)),this.nReq=0,this.nReqParticles=0}_buildMesh(e){let t=new sn;t.setAttribute(`position`,new Wt(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),t.setIndex([0,1,2,0,2,3]),t.boundingSphere=new Fe(new k,1e7),t.instanceCount=this.N;let n=Vc(),r=Hc(),i=new _i({name:`Spray`,lit:!1,transparent:!0,depthWrite:!1,depthTest:!0,side:`double`,blending:`premultiplied`,modules:[Rc],uniforms:{intensity:[`f32`,1],maxDistance:[`f32`,320]},storage:{sprayPosR:this.pos,sprayVelR:this.vel,sprayInfoR:this.info},textures:{sprayPuff:n,sprayDots:r,spraySceneDepth:{texture:()=>e.depthTexture}},varyings:{vUV:`vec2f`,vCol:`vec4f`,vMisc:`vec4f`,vFwd:`vec4f`},vertex:`
	let posA = sprayPosR[ v.instance ];
	let velA = sprayVelR[ v.instance ];
	let info = sprayInfoR[ v.instance ];
	let p = posA.xyz;
	let age = posA.w;
	let vel = velA.xyz;
	let kind = info.x;
	let life = info.y;
	let isDrop = kind < 0.5;
	let isLig = kind > 1.5 && kind < 2.5;
	let isMist = kind > 0.5 && kind < 1.5;
	let water = isDrop || isLig; // clear water: drops and ligaments
	let alive = life > 0.0 && age < life;

	let toCam = frame.cameraPos - p;
	let dist = max( length( toCam ), 0.05 );
	let Vd = toCam / dist;

	// pixel footprint at this distance: drops are drawn at least ~1.3 px wide
	let p11 = frame.proj[ 1 ][ 1 ];
	let pixel = dist * 2.0 / ( p11 * frame.resolution.y );
	let r0 = velA.w; // radius (m)
	// dense spray is thrown out of the splash as a compact mass and spreads (grows from ~half size)
	let tAge = age / max( life, 1e-3 );
	let r = select( r0, r0 * mix( 0.45, 1.0, smoothstep( 0.0, 0.25, tAge ) ), kind > 2.5 && kind < 3.5 );
	let size = max( r, pixel * 1.3 );

	// motion blur along the velocity projected on the view plane; ligaments are elongated anyway
	let vPerp = vel - Vd * dot( vel, Vd );
	let speed = length( vPerp );
	let stretchLen = speed * ${Ic(`kind`,Pc.stretch)};
	let elong = select( 0.0, r * 2.0, isLig );
	let up = select( vec3f( 0.0, 1.0, 0.0 ), vPerp / max( speed, 1e-3 ), speed > 1e-3 );
	// clouds: random rotation that slowly turns
	let rot = fract( info.w ) * 6.283 + age * ( fract( info.w ) - 0.5 );
	let camRight = normalize( cross( vec3f( 0.0, 1.0, 0.0 ), Vd ) + vec3f( 1e-5, 0.0, 0.0 ) );
	let camUp = cross( Vd, camRight );
	let mRight = camRight * cos( rot ) + camUp * sin( rot );
	let mUp = camUp * cos( rot ) - camRight * sin( rot );
	// torn sheets (dense spray) are drawn along their motion too, tilted a little at random and
	// stretched by their speed: fibrous, streaked silhouettes instead of round puffs
	let isSheet = kind > 2.5;
	let isClear = kind > 3.5; // clear sheet (bow sheet)
	let side = normalize( cross( Vd, up ) );
	let tilt = ( fract( info.w * 7.31 ) - 0.5 ) * 0.7;
	let sUp = up * cos( tilt ) + side * sin( tilt );
	let sSide = side * cos( tilt ) - up * sin( tilt );
	// mist streams with the air: drawn along its motion, stretched by its speed (wisps, not discs)
	let alongMotion = isSheet || ( isMist && speed > 0.3 );
	let axisY = select( select( mUp, sUp, alongMotion ), up, water );
	let axisX = select( select( mRight, sSide, alongMotion ), side, water );
	let sheetLen = select( 0.0, size * clamp( speed * 0.08, 0.0, 0.8 ), isSheet );
	let mistLen = select( 0.0, size * clamp( ( speed - 0.3 ) * 0.35, 0.0, 1.4 ), isMist );
	let halfY = size + stretchLen * 0.5 + elong + sheetLen + mistLen;
	let halfX = select( size, size * 1.05, isSheet );
	let corner = v.position.xy;
	let world = p + axisX * ( corner.x * halfX ) + axisY * ( corner.y * halfY );

	// coverage that conserves the water's cross-section: the drop's projected area (and the time it
	// spends on each pixel of its streak) spread over the drawn footprint. For the gaussian
	// footprint exp( -k d^2 ) the peak is k r (r + elong) / ( halfX halfY ). Clouds: lost to the clamp.
	let kShape = select( 3.5, 4.5, isLig );
	let cover = select( sat( r / size ), min( r * ( r + elong ) * kShape / ( halfX * halfY ), 1.0 ), water );

	// ---- lighting (per particle)
	let L = frame.sunDir;
	let cosT = dot( - Vd, L ); // 1 = looking toward the sun through the particle
	let cosA = dot( Vd, L );
	let sunVis = sprayCloudShadow( p.xz ) * sprayWaveShadow( p, info.w );
	let sun = frame.sunColor * sunVis;
	// clear water (drop, ligament): the bright sky it refracts and reflects, a strong forward lobe
	// (diffraction + refraction) when backlit, a small glint from any side
	let cWater = frame.skyIrradiance * 0.9 + sun * ( sprayPhaseHG( cosT, 0.85 ) * 1.2 + 0.12 );
	// dense spray: multiply scattered, white from any side (a diffuse sphere: its far side is in its
	// own shadow), plus a forward lobe
	let lambert = ( sqrt( max( 1.0 - cosA * cosA, 0.0 ) ) + ( PI - acos( clamp( cosA, -1.0, 1.0 ) ) ) * cosA ) / PI;
	// (the forward lobe is passed on separately: thin, torn parts glow with it, thick parts shade it)
	let cSpray = sun * ( ( lambert * 0.65 + 0.35 ) / PI ) + frame.skyIrradiance * 1.15;
	let fSpray = sun * ( sprayPhaseHG( cosT, 0.6 ) * 0.9 );
	// mist: a thin veil of fine drops, strongly forward scattering, tinted by the sky
	let cMist = sun * ( 0.25 / PI ) + frame.skyIrradiance * 0.9;
	let fMist = sun * sprayPhaseHG( cosT, 0.75 );
	// clear sheet: thin water, the sky it shows and a little sun off its surface; the sun shining
	// through it (forward lobe) is passed on: the thin torn parts glow when backlit
	let cClear = frame.skyIrradiance * 0.95 + sun * 0.05;
	let fClear = sun * ( sprayPhaseHG( cosT, 0.8 ) * 1.1 );
	let col = select( select( select( cSpray, cClear, isClear ), cMist, isMist ), cWater, water );
	o.vFwd = vec4f( select( select( select( fSpray, fClear, isClear ), fMist, isMist ), vec3f( 0.0 ), water ), halfX / pixel );

	// opacity over the particle's life
	let t = age / max( life, 1e-3 );
	let fadeIn = smoothstep( 0.0, ${Ic(`kind`,Pc.fadeIn)}, t );
	let fadeOut = 1.0 - smoothstep( ${Ic(`kind`,Pc.fadeOut)}, 1.0, t );
	let baseA = ${Ic(`kind`,Pc.alpha)};
	// far: fade out; very near the eye: sheets and mist would fill the screen (and cost a lot of overdraw)
	let distFade = smoothstep( mat.maxDistance, mat.maxDistance * 0.55, dist ) * select( smoothstep( 0.6, 3.0, dist ), 1.0, water );
	let a = baseA * fadeIn * fadeOut * cover * distFade * mat.intensity;

	o.vUV = corner;
	o.vCol = vec4f( col, a );
	// x: kind + 0.45 * life fraction (the kind tests below have 0.5 of margin)
	o.vMisc = vec4f( kind + sat( t ) * 0.45, info.z, size, fract( info.w ) );

	// dead particles collapse off-screen
	v.useWorld = true;
	v.worldPos = select( vec3f( 0.0, -1e5, 0.0 ), world, alive && a > 1e-4 );
	v.worldNormal = Vd;
`,output:`
	let uv = in.vs.vUV;
	let vMisc = in.vs.vMisc;
	let kind = vMisc.x;
	let isDrop = kind < 0.5;
	let isLig = kind > 1.5 && kind < 2.5;
	let isSheet = kind > 2.5;
	let isClear = kind > 3.5;
	let t = sat( fract( kind ) / 0.45 ); // life fraction
	let r2 = dot( uv, uv );
	let sd = vec2f( vMisc.w, vMisc.w * 1.7 );
	// drop: gaussian streak; ligament: a slightly sharper, beaded blob
	let drop = max( exp( r2 * - 3.5 ) - 0.03, 0.0 );
	let lig = max( exp( r2 * - 4.5 ) * ( sin( uv.y * 5.0 + vMisc.w * 40.0 ) * 0.2 + 0.9 ) - 0.03, 0.0 );
	// torn sheet: noise streaked along the motion (uv.y), eroded from its edges inward and more and
	// more as it ages, so it tears into strands and fragments instead of shrinking. Thick parts are
	// dense white water, the torn edges thin and translucent.
	let env = sat( 1.0 - r2 );
	let fib = textureSample( sprayPuff, smpLinearRepeat, vec2f( uv.x * 0.5, uv.y * 0.26 ) + sd ).x;
	let fine = textureSample( sprayPuff, smpLinearRepeat, vec2f( uv.x * 1.2, uv.y * 0.6 ) + sd * 2.3 ).x;
	let field = fib * 0.6 + fine * 0.4 + ( env - 0.55 ) * 0.75 - smoothstep( 0.8, 1.0, r2 );
	// a torn sheet only a few pixels across can't show its tears: a solid white dot, and a cluster of
	// them reads as cauliflower puffs. Small on screen, it is drawn thinner and more torn: a far
	// splash-up is a ragged, see-through burst
	let farK = smoothstep( 14.0, 3.0, in.vs.vFwd.w ) * select( 0.0, 1.0, isSheet && ! isClear );
	let erode = mix( 0.26, 0.7, t ) + farK * 0.16;
	let dens = sat( ( field - erode ) * 3.0 );
	// torn edges are thin, translucent water: soft and see-through, the core dense white
	let torn = smoothstep( erode - 0.04, erode + 0.2, field ) * ( dens * 0.45 + 0.55 );
	// ... which breaks up into a cluster of drops: many small dots in a ragged envelope that thins
	// out as it ages (sub-pixel drops average out through the mipmaps: never a solid blob)
	let dots = textureSample( sprayDots, smpLinearRepeat, uv * vec2f( 0.5, 0.32 ) + sd * 3.7 ).x;
	let swarm = dots * smoothstep( 0.25, 0.55, fib + env * 0.45 - t * 0.2 ) * ( 1.0 - t * 0.5 );
	let sheet = max( torn * ( 1.0 - smoothstep( 0.15, 0.6, t ) ), swarm );
	// mist: a soft veil of low-frequency noise that drifts and thins, never a disc
	let m1 = textureSample( sprayPuff, smpLinearRepeat, uv * 0.2 + sd ).x;
	let m2 = textureSample( sprayPuff, smpLinearRepeat, uv * 0.55 + sd * 3.1 ).x;
	let veil = smoothstep( 0.28, 0.8, m1 * 0.7 + m2 * 0.3 + env * 0.3 - 0.12 ) * sqrt( env ) * ( 1.0 - t * 0.4 );
	let shape = select( select( select( veil, sheet, isSheet ), lig, isLig ), drop, isDrop );
	// self-shadowing inside thick sheets; the forward-scattered sun lights up the thin parts
	let shade = select( 1.0, 1.0 - dens * 0.15, isSheet && ! isClear );
	let glow = select( select( 1.0, 1.0 - dens * 0.6, isSheet ), 1.0 - dens * 0.3, isClear );

	// soft intersections: opaque scene depth and the water surface under the particle
	// (depth via exact texel loads; reversed-Z, view z negative in front of the camera)
	let dsz = vec2f( textureDimensions( spraySceneDepth ) );
	let q = vec2i( clamp( in.pixel * frame.invResolution, vec2f( 0.0 ), vec2f( 0.9999 ) ) * dsz );
	let sceneZ = - viewDepth( textureLoad( spraySceneDepth, q, 0 ) );
	let posViewZ = ( frame.view * vec4f( in.P, 1.0 ) ).z;
	let soft = vMisc.z * 1.5 + 0.03;
	let fadeScene = sat( ( posViewZ - sceneZ ) / soft );
	let fadeWater = sat( ( in.P.y - vMisc.y ) / ( soft * 0.6 ) + 0.15 );
	let aOut = in.vs.vCol.w * shape * fadeScene * fadeWater * ( 1.0 - farK * 0.4 );
	if ( aOut < 0.002 ) { discard; }
	r.color = vec4f( ( in.vs.vCol.rgb * shade + in.vs.vFwd.xyz * glow ) * aOut, aOut );
`}),a=i.pipelineKey;i.pipelineKey=()=>(this._matHooked||(this._matHooked=!0,i.modules=[Rc,this._hooks()]),a.call(i)),this.material=i,this.params={intensity:i.uniforms.intensity,maxDistance:i.uniforms.maxDistance};let o=this.mesh=new cn(t,i);o.count=this.N,o.frustumCulled=!1,o.castShadow=!1,o.receiveShadow=!1,o.renderOrder=20,o.layers.set(ra.TRANSPARENT),o.name=`Spray`}};function Bc(e,t,n){let r=new qn({label:n,width:t,height:t,format:`rgba8unorm`,mips:!0,usage:[`sample`,`copyDst`,`render`],data:e,sampler:`linearRepeat`});return r.getGPU(),Yi(r),r}function Vc(e=64){let t=new Uint8Array(e*e*4),n=(e,t,n)=>{let r=Math.sin(e%n*127.1+t%n*311.7+n*17.3)*43758.5453;return r-Math.floor(r)},r=(e,t,r)=>{let i=Math.floor(e),a=Math.floor(t),o=e-i,s=t-a,c=o*o*(3-2*o),l=s*s*(3-2*s),u=n(i,a,r),d=n(i+1,a,r),f=n(i,a+1,r),p=n(i+1,a+1,r);return(u*(1-c)+d*c)*(1-l)+(f*(1-c)+p*c)*l};for(let n=0;n<e;n++)for(let i=0;i<e;i++){let a=0,o=.5,s=0;for(let t=4;t<=32;t*=2)a+=r(i/e*t,n/e*t,t)*o,s+=o,o*=.55;let c=Math.max(0,Math.min(1,(a/s-.2)*1.6)),l=(n*e+i)*4;t[l]=t[l+1]=t[l+2]=Math.round(c*255),t[l+3]=255}return Bc(t,e,`sprayPuff`)}function Hc(e=128,t=150){let n=new Uint8Array(e*e*4),r=12345,i=()=>(r=r*1664525+1013904223>>>0)/4294967296,a=new Float32Array(e*e);for(let n=0;n<t;n++){let t=i()*e,n=i()*e,r=Math.min(.9*(1-i()*.97)**-.55,6),o=Math.ceil(r+1.5);for(let i=-o;i<=o;i++)for(let s=-o;s<=o;s++){let o=((Math.floor(t)+s)%e+e)%e,c=((Math.floor(n)+i)%e+e)%e,l=Math.hypot(Math.floor(t)+s+.5-t,Math.floor(n)+i+.5-n),u=Math.max(0,Math.min(1,r+.5-l));a[c*e+o]=Math.max(a[c*e+o],u)}}for(let t=0;t<e*e;t++){let e=Math.round(a[t]*255);n[t*4]=n[t*4+1]=n[t*4+2]=e,n[t*4+3]=255}return Bc(n,e,`sprayDots`)}var Uc=t({FLASH:()=>Qc,LocalLights:()=>al,addBoatLights:()=>ol,addVillageLights:()=>sl,localLightsModule:()=>$c}),Wc=8,Gc=()=>Array.from({length:Wc},()=>new A),Kc=new tr(`LocalLightParams`,{pos:[`vec4f[${Wc}]`,Gc()],col:[`vec4f[${Wc}]`,Gc()],dir:[`vec4f[${Wc}]`,Gc()],count:[`i32`,0],flashOn:[`f32`,0],flashCone:[`vec2f`,new E(.99,.82)],flashPos:[`vec3f`,new k],flashDir:[`vec3f`,new k(0,0,-1)],flashCol:[`vec3f`,new k]},{label:`localLights`}),qc=Kc.fields,Jc={array:qc.pos.value},Yc={array:qc.col.value},Xc={array:qc.dir.value},Zc=qc.count,Qc={on:qc.flashOn,pos:qc.flashPos,dir:qc.flashDir,col:qc.flashCol,cone:qc.flashCone},$c=new ar({name:`localLights`,deps:[Pr,Wr],uniforms:Kc,uniformName:`localLights`,code:`
// spot profile shared by the shading, the beam and the snow: hot centre, soft edge, faint spill
fn localLightsSpotProfile( cd: f32, cosInner: f32, cosOuter: f32 ) -> f32 {
	let m = smoothstep( cosOuter, cosInner, cd );
	return max( m * m, smoothstep( cosOuter - 0.55, cosOuter, cd ) * 0.05 );
}

fn hookLocalLights( s: Surface, P: vec3f, N: vec3f, V: vec3f, acc: ptr<function, LightAccum> ) {
#if !IS_WATER && !NO_LOCAL_LIGHTS
	let diffuseColor = s.albedo * ( 1.0 - s.metalness );
	let specF0 = mix( vec3f( 0.04 ) * s.specularIntensity, s.albedo, s.metalness );
	let specF90 = mix( s.specularIntensity, 1.0, s.metalness );
	let rough = clamp( s.roughness, 0.03, 1.0 );
	for ( var i = 0; i < localLights.count; i++ ) {
		let p = localLights.pos[ i ];
		let d = p.xyz - P;
		let d2 = dot( d, d );
		if ( d2 < p.w ) {
			let c = localLights.col[ i ];
			let sd = localLights.dir[ i ];
			let L = d * inverseSqrt( max( d2, 1e-6 ) );
			// smooth range window (1 - (d/r)^4)^2 on the inverse-square law
			let x = d2 / p.w;
			let win = sat( 1.0 - x * x );
			// spot: hot centre, soft edge at the outer cone, faint wide spill
			let spot = localLightsSpotProfile( dot( -L, sd.xyz ), c.w, sd.w );
			// Beer-Lambert over the underwater part of the path (straight, mean sea level): red dies
			// within metres, so what the torch lights far away under water is dim and blue-green
			let r = d2 * inverseSqrt( max( d2, 1e-6 ) );
			let under = sat( ( frame.seaLevel - min( P.y, p.y ) ) / max( abs( p.y - P.y ), 1e-3 ) );
			let Tw = exp( -( frame.waterAbsorption + frame.waterScattering ) * ( r * under ) );
			// the + 0.15 m^2 softens the near field of a lamp's finite size (no hot spot on the post)
			let lightColor = c.xyz * Tw * ( win * win * spot / ( d2 + 0.15 ) );
			let irradiance = max( dot( N, L ), 0.0 ) * lightColor;
#if LOCAL_LIGHTS_CHEAP
			// foliage (heavy overdraw): Lambert only
			( *acc ).directDiffuse += irradiance * diffuseColor * INV_PI;
#else
			( *acc ).directDiffuse += irradiance * diffuseColor * INV_PI;
			( *acc ).directSpecular += irradiance * BRDF_GGX( L, V, N, specF0, specF90, rough );
#if SHEEN
			( *acc ).directSpecular += irradiance * BRDF_Sheen( L, V, N, s.sheenColor, max( s.sheenRoughness, 0.07 ) );
#endif
#endif
		}
	}
#endif
}
`});Fr.set(`localLights`,$c);var el=new k,tl=new k,nl=new k,rl=new k,il=(e,t,n)=>{let r=Math.min(1,Math.max(0,(e-t)/(n-t)));return r*r*(3-2*r)},al=class{constructor(){this.sources=[],this.enabled=!0,this.strength=1,this.flashlight={on:!1,intensity:55,range:30,color:new De(1,.71,.49),cosInner:Math.cos(T.degToRad(9)),cosOuter:Math.cos(T.degToRad(35)),position:new k,dir:new k(0,0,-1),primed:!1},this._list=[],this.time=0,this.active=0}add(e){return e.phase=e.phase??Math.random()*100,this.sources.push(e),e}toggleFlashlight(e=!this.flashlight.on){return this.flashlight.on=e,this.flashlight.primed=!1,e}update(e,t){this.time+=t;let n=0;Qc.on.value=this.flashlight.on&&this.enabled?1:0;let r=Jc.array,i=Yc.array,a=Xc.array,o=this.flashlight;if(o.on&&this.enabled){e.updateMatrixWorld();let s=e.matrixWorld.elements;nl.set(s[0],s[1],s[2]).normalize(),rl.set(s[4],s[5],s[6]).normalize(),tl.set(-s[8],-s[9],-s[10]).normalize(),o.primed||=(o.dir.copy(tl),!0),o.dir.lerp(tl,1-Math.exp(-t/.06)).normalize(),o.position.setFromMatrixPosition(e.matrixWorld).addScaledVector(nl,.2).addScaledVector(rl,-.22).addScaledVector(tl,.15);let c=o.intensity*(.08+.92*il(Zr.night.value,0,.6));r[0].set(o.position.x,o.position.y,o.position.z,o.range*o.range),i[0].set(o.color.r*c,o.color.g*c,o.color.b*c,o.cosInner),a[0].set(o.dir.x,o.dir.y,o.dir.z,o.cosOuter),n=1,Qc.pos.value.copy(o.position),Qc.dir.value.copy(o.dir),Qc.col.value.set(o.color.r*c,o.color.g*c,o.color.b*c),Qc.cone.value.set(o.cosInner,o.cosOuter)}let s=il(Zr.night.value,.15,.75)*this.strength;if(s>.002&&this.enabled){let t=e.position,o=this._list;o.length=0;for(let e of this.sources)e.enabled!==!1&&(e.update&&e.update(),e.d2=e.position.distanceToSquared(t),o.push(e));o.sort((e,t)=>e.d2-t.d2);let c=Wc-n,l=o.length>c?Math.sqrt(o[c].d2):1/0;for(let e=0;e<Math.min(c,o.length);e++){let t=o[e],c=Number.isFinite(l)?il(Math.sqrt(t.d2),l,l*.8):1,u=t.flicker?1+t.flicker*Math.sin(this.time*9+t.phase)*Math.sin(this.time*5.3+t.phase*.37):1,d=t.intensity*s*c*u*(t.scale??1);if(d<=1e-4)continue;let f=t.range;r[n].set(t.position.x,t.position.y,t.position.z,f*f),i[n].set(t.color.r*d,t.color.g*d,t.color.b*d,t.cosInner??-1.5),t.dir?a[n].set(t.dir.x,t.dir.y,t.dir.z,t.cosOuter??-2):a[n].set(0,-1,0,-2),n++}}Zc.value=n,this.active=n}};function ol(e,t){let n=t.lines,r=t.group,i=[{p:[0,2.24,.42],color:[1,.84,.62],intensity:.9,range:5.5,kind:`boatDome`},{p:[-.45,1.5,1.12],color:[.45,.75,1],intensity:.12,range:2.2,kind:`boatInstruments`},{p:[.47,3.45,-.47],color:[1,.06,.03],intensity:1.4,range:8,kind:`boatNav`,side:[1,0,0]},{p:[-.47,3.45,-.47],color:[.05,1,.3],intensity:1.4,range:8,kind:`boatNav`,side:[-1,0,0]},{p:[0,3.97,-.5],color:[1,.95,.85],intensity:1.2,range:8,kind:`boatNav`},{p:[0,n.sheerY(0)+.1,n.zAft-.05],color:[1,.95,.85],intensity:.8,range:7,kind:`boatNav`}],a=[];for(let t of i){let n=new k(...t.p),i=t.side?new k(...t.side):null,o={position:new k,color:new De(...t.color),intensity:t.intensity,range:t.range,kind:t.kind,dir:i?new k:null,cosInner:i?.25:void 0,cosOuter:i?-.2:void 0,update(){r.updateWorldMatrix(!0,!1),this.position.copy(n).applyMatrix4(r.matrixWorld),i&&this.dir.copy(i).transformDirection(r.matrixWorld)}};o.update(),a.push(e.add(o))}return a}function sl(e,t){let n={lantern:1.5,pathLight:1,window:.8},r={lantern:11,pathLight:7,window:6};for(let i of t.getLightSources()){let a=i.kind||`lantern`,o={position:i.position,color:i.color,intensity:i.intensity*(n[a]??1.2),range:r[a]??12,kind:a};if(a===`window`){let e=null,n=1/0;for(let r of t.buildings||[]){let t=(r.x-i.position.x)**2+(r.z-i.position.z)**2;t<n&&(n=t,e=r)}let r=e?el.set(i.position.x-e.x,0,i.position.z-e.z):el.set(0,0,1);r.lengthSq()<1e-6&&r.set(0,0,1),r.normalize(),o.position=i.position.clone().addScaledVector(r,.35),o.dir=r.clone(),o.cosInner=.35,o.cosOuter=-.15}else o.flicker=.08;e.add(o)}}var cl=1.333,ll=.35,ul=ll,dl=16,fl=new ar({name:`underwater-flash`,deps:[$c],code:`
fn uwFlashOn() -> f32 { return localLights.flashOn; }
fn uwFlashPos() -> vec3f { return localLights.flashPos; }
fn uwFlashDir() -> vec3f { return localLights.flashDir; }
fn uwFlashCol() -> vec3f { return localLights.flashCol; }
fn uwFlashCone() -> vec2f { return localLights.flashCone; }
`}),pl=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},ml=class{constructor({depthTexture:e,maskTexture:t,query:n,caustics:r,fft:i}){this.depthTexture=e,this.maskTexture=t,this.query=n,this.caustics=r,this.fft=i,this.mediumTexture=null,this.uniforms=new tr(`UnderwaterParams`,{camWorld:[`mat4x4f`,new j],camPos:[`vec3f`,new k],lensDistance:[`f32`,.1],proj:[`vec4f`,new A(1,1,.1,1e3)],shafts:[`f32`,1],band:[`f32`,9],enabled:[`f32`,1],torchBeam:[`f32`,3],hasShafts:[`f32`,0]},{label:`underwater`});let a=this.uniforms.fields;this.lensDistance=a.lensDistance,this.shafts=a.shafts,this.band=a.band,this.enabled=a.enabled,this.torchBeam=a.torchBeam,this.camPos=a.camPos,this.camWorld=a.camWorld,this.proj=a.proj,this._module=null,this.shaftTarget=new Jn(1,1,{colors:[`rgba16float`],label:`uwShafts`}),this._shaftPass=null}setSize(e,t){this.shaftTarget.setSize(Math.max(1,Math.ceil(e/2)),Math.max(1,Math.ceil(t/2)))}get shaftPass(){return this._shaftPass||=new Zi({label:`underwater shafts`,colorFormats:[`rgba16float`],modules:[this.module],code:this._shaftCode()}),this._shaftPass}renderShafts(e){this.uniforms.fields.hasShafts.value=+!!e,e&&this.shaftPass.render({colorViews:[this.shaftTarget.texture],clear:[0,0,0,0]})}updateCamera(e){e.updateMatrixWorld(),this.camPos.value.setFromMatrixPosition(e.matrixWorld),this.camWorld.value.copy(e.matrixWorld);let t=e.projectionMatrix.elements;this.proj.value.set(t[0],t[5],e.near,e.far),this.lensDistance.value=e.near}get module(){return this._module||=new ar({name:`underwater`,deps:[Pr,this.query&&this.query.module,this.caustics&&this.caustics.module,fl],uniforms:this.uniforms,uniformName:`underwaterParams`,bindings:{underwaterDepth:{texture:()=>this.depthTexture},underwaterMask:{texture:()=>this.maskTexture}},code:this._code()}),this._module}get compositeModule(){return this._compositeModule||=new ar({name:`underwater-composite`,deps:[this.module],bindings:{underwaterMediumTex:{texture:()=>this.mediumTexture},underwaterShaftTex:{texture:()=>this.shaftTarget.texture}},code:this._compositeCode()}),this._compositeModule}_code(){return`
const UW_STRADDLE: f32 = ${pl(ul)};
const UW_BAND: i32 = ${dl};
const UW_IOR: f32 = ${pl(cl)};

// reversed-Z depth -> view Z (negative)
fn underwaterViewZ( d: f32 ) -> f32 {
	let n = underwaterParams.proj.z; let f = underwaterParams.proj.w;
	return n * f / ( ( n - f ) * d - n );
}

// view-space ray for screen uv (unnormalized, z = -1)
fn underwaterViewRay( uv: vec2f ) -> vec3f {
	let ndc = vec2f( uv.x * 2.0 - 1.0, ( 1.0 - uv.y ) * 2.0 - 1.0 );
	return vec3f( ndc.x / underwaterParams.proj.x, ndc.y / underwaterParams.proj.y, -1.0 );
}

fn underwaterWorldDir( uv: vec2f ) -> vec3f {
	return normalize( ( underwaterParams.camWorld * vec4f( underwaterViewRay( uv ), 0.0 ) ).xyz );
}

fn _uwDepthAt( uv: vec2f ) -> f32 {
	let size = vec2f( textureDimensions( underwaterDepth ) );
	return textureLoad( underwaterDepth, vec2i( clamp( uv, vec2f( 0.0 ), vec2f( 0.9999 ) ) * size ), 0 );
}

// Medium at the near clip plane for each pixel (1: water, 0: air).
//  - a water surface in view: the side it is seen from (written by the water material) is the
//    medium between the lens and the surface
//  - no surface in view: the ray never crosses the surface beyond the lens, so it is in the medium
//    of its far end: an object hit below the surface is in water; the sky is air (a downward ray
//    that reaches nothing is in water)
// The waterline on the lens is then exactly where the rendered surface crosses the near plane:
// the surface fragments on one side end right there, and the far ends on the other side agree.
// Farther than STRADDLE from the surface the near plane can't reach it: the camera's medium.
fn underwaterMedium( uv: vec2f ) -> f32 {
	let size = vec2f( textureDimensions( underwaterMask ) );
	let px = vec2i( clamp( uv, vec2f( 0.0 ), vec2f( 0.9999 ) ) * size );
	let m = textureLoad( underwaterMask, px, 0 );
	let camH = underwaterParams.camPos.y - waterQueryCameraState().x;
	var water = select( 0.0, 1.0, camH < 0.0 );
	if ( m.y > 0.5 ) {
		water = m.x;
	} else if ( abs( camH ) < UW_STRADDLE ) {
		let d = _uwDepthAt( uv );
		let ray = underwaterViewRay( uv );
		let dirW = ( underwaterParams.camWorld * vec4f( ray, 0.0 ) ).xyz;
		if ( d < 1e-7 ) {
			water = select( 0.0, 1.0, dirW.y < 0.0 );
		} else {
			let q = underwaterParams.camPos + dirW * ( - underwaterViewZ( d ) );
			water = select( 0.0, 1.0, q.y < waterQueryHeightAtXZ( q.xz ) );
		}
	}
	return water;
}

`}_shaftCode(){return`
fn _uwIgn( px: vec2f ) -> f32 { return fract( fract( dot( px, vec2f( 0.06711056, 0.00583715 ) ) ) * 52.9829189 ); }

fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let pixel = in.pos.xy;
	let d = _uwDepthAt( uv );
	let vz = underwaterViewZ( d );
	let ray = underwaterViewRay( uv );
	let dist = max( min( length( ray * ( - vz ) ), 600.0 ) - underwaterParams.lensDistance * length( ray ), 0.0 );
	let dir = underwaterWorldDir( uv );
	let st = waterQueryCameraState();
	let sigS = frame.waterScattering;
	let sigT = frame.waterAbsorption + sigS;

	let Ls = - refract( - frame.sunDir, vec3f( 0.0, 1.0, 0.0 ), 1.0 / UW_IOR ); // toward the sun, underwater
	let mu = max( Ls.y, 0.15 );
	let cosPh = dot( dir, Ls );
	let g = 0.85;
	let phase = ( 1.0 - g * g ) / ( 4.0 * PI ) / pow( max( 1.0 + g * g - cosPh * 2.0 * g, 1e-4 ), 1.5 ) * 0.75 + 0.25 / ( 4.0 * PI );

	let sunE = frame.sunColor * 0.96;

	var shafts = vec3f( 0.0 );
${this.caustics&&this.caustics.module?`
		{
			let steps = 20;
			let maxD = min( dist, 22.0 );
			let ds = maxD / f32( steps );
			// interleaved gradient noise on the pixel grid, moved every frame (Jimenez 2014) so the
			// temporal resolve integrates the steps instead of freezing a noise pattern on screen
			let fragPx = pixel + f32( frame.frameIndex % 64u ) * 5.588238;
			let jitter = _uwIgn( fragPx );
			// gusts / slicks vary over hundreds of metres: one sample for the whole march
			let detK = causticsDetailK( underwaterParams.camPos.xz + dir.xz * ( maxD * 0.5 ) );
			for ( var i = 0; i < steps; i++ ) {
				let s = ( f32( i ) + jitter ) * ds;
				let p = underwaterParams.camPos + dir * s;
				let z = max( st.x - p.y, 0.01 );
				let caus = causticsSampleShaft( p, z, 1.5, detK );
				let Tl = exp( - sigT * ( s + z / mu ) );
				shafts += ( caus - 1.0 ) * Tl * ds;
			}
			shafts = shafts * sunE * sigS * phase * underwaterParams.shafts * 2.5;
		}`:``}
	// diver's torch: single scattering of the flashlight cone along the view ray (the torch sits
	// beside the eye, so the beam is a shaft slightly off the view axis), extinction on the light
	// and the view legs, same phase function, up to the scene depth
	var torch = vec3f( 0.0 );
	if ( uwFlashOn() > 0.5 ) {
		let tSteps = 8;
		let tMax = min( dist, 25.0 );
		let tds = tMax / f32( tSteps );
		let tPx = pixel + f32( frame.frameIndex % 64u ) * 5.588238 + 17.3;
		let tJit = _uwIgn( tPx );
		let fpos = uwFlashPos(); let fdir = uwFlashDir(); let cone = uwFlashCone();
		for ( var i = 0; i < tSteps; i++ ) {
			let s = ( f32( i ) + tJit ) * tds;
			let v = underwaterParams.camPos + dir * s - fpos;
			let r2 = max( dot( v, v ), 1e-4 );
			let r = sqrt( r2 );
			let Lr = v / r;
			let spot = localLightsSpotProfile( dot( Lr, fdir ), cone.x, cone.y );
			// same lobe as the sun in-scatter (0.75 forward g = 0.85 + 0.25 isotropic), Schlick's form
			let sk = 1.55 * g - 0.55 * g * g * g;
			let sd = 1.0 - dot( dir, - Lr ) * sk;
			let ph = ( 1.0 - sk * sk ) / ( 4.0 * PI ) * 0.75 / ( sd * sd ) + 0.25 / ( 4.0 * PI );
			torch += exp( - sigT * ( r + s ) ) * ( spot * ph / ( r2 + 0.15 ) );
		}
		// x3: the suspended particles scatter more than the clear-water coefficient (the beam reads)
		torch = torch * uwFlashCol() * sigS * tds * underwaterParams.torchBeam;
	}

	return vec4f( max( shafts, vec3f( 0.0 ) ) + torch, dist );
}
`}_compositeCode(){return`
fn _uwMed( pc: vec2i, dy: i32, mSize: vec2i ) -> f32 {
	return textureLoad( underwaterMediumTex, vec2i( pc.x, clamp( pc.y + dy, 0, mSize.y - 1 ) ), 0 ).r;
}

fn _uwLit( m: f32, sigT: vec3f, zc: f32, dirY: f32, dist: f32 ) -> vec3f {
	let a = sigT * zc / m;
	let kk = sigT * ( 1.0 - dirY / m );
	let e0 = exp( - a );
	let e1 = exp( - max( a + kk * dist, vec3f( 0.0 ) ) );
	return select( ( e0 - e1 ) / kk, e0 * dist, abs( kk ) < vec3f( 1e-4 ) );
}

// pixel: fragment coordinate of the composite (screenCoordinate)
fn underwaterComposite( uv: vec2f, pixel: vec2f ) -> vec4f {
	let mSize = vec2i( textureDimensions( underwaterMediumTex ) );
	let pc = clamp( vec2i( uv * vec2f( mSize ) ), vec2i( 0 ), mSize - 1 );
	let here = _uwMed( pc, 0, mSize );
	let under = here > 0.5;

	// distance to the waterline on the lens in pixels, searched vertically (the line runs roughly
	// across the screen: no camera roll, and over the few cm of the lens the surface is a plane)
	var lineDist = 1e4;
	var lineDir = 0.0; // uv.y direction toward the other medium
	let camH = underwaterParams.camPos.y - waterQueryCameraState().x;
	if ( abs( camH ) < UW_STRADDLE ) {
		let flips = abs( _uwMed( pc, -8, mSize ) - here ) + abs( _uwMed( pc, 8, mSize ) - here ) + abs( _uwMed( pc, -UW_BAND, mSize ) - here ) + abs( _uwMed( pc, UW_BAND, mSize ) - here );
		if ( flips > 0.5 ) {
			for ( var i = 1; i < UW_BAND + 1; i++ ) {
				let up = abs( _uwMed( pc, -i, mSize ) - here ) > 0.5;
				let down = abs( _uwMed( pc, i, mSize ) - here ) > 0.5;
				if ( lineDist > 1e3 && ( up || down ) ) {
					lineDist = f32( i ) - 0.5;
					lineDir = select( 1.0, -1.0, up );
				}
			}
		}
	}

	// ---- meniscus band: rounded water edge acting like a cylindrical lens; samples are pushed
	// away from the line on both sides
	let bandW = underwaterParams.band;
	let tBand = clamp( lineDist / bandW, 0.0, 1.0 );
	let bendPx = tBand * sqrt( max( 1.0 - tBand * tBand, 0.0 ) ) * bandW * 0.8;
	let uvB = uv - vec2f( 0.0, lineDir * bendPx / f32( mSize.y ) );
	let base = postSceneSample( uvB );

	var result = base;

	if ( under && underwaterParams.enabled > 0.5 ) {
		// scene distance along this pixel
		let d = _uwDepthAt( uv );
		let vz = underwaterViewZ( d );
		let ray = underwaterViewRay( uv );
		// the water between the eye and the lens is clipped away: the medium starts at the lens
		let dist = max( min( length( ray * ( - vz ) ), 600.0 ) - underwaterParams.lensDistance * length( ray ), 0.0 );
		let dir = underwaterWorldDir( uv );

		let st = waterQueryCameraState();
		let zc = max( st.x - underwaterParams.camPos.y, 0.0 ); // camera depth below the surface
		let sigA = frame.waterAbsorption;
		let sigS = frame.waterScattering;
		let sigT = sigA + sigS;

		let Ls = - refract( - frame.sunDir, vec3f( 0.0, 1.0, 0.0 ), 1.0 / UW_IOR ); // toward the sun, underwater
		let mu = max( Ls.y, 0.15 );
		let cosPh = dot( dir, Ls );
		let g = 0.85;
		let phase = ( 1.0 - g * g ) / ( 4.0 * PI ) / pow( max( 1.0 + g * g - cosPh * 2.0 * g, 1e-4 ), 1.5 ) * 0.75 + 0.25 / ( 4.0 * PI );

		// light arriving at depth z: E0 exp(-sigT z / m); along the ray z(s) = zc - dir.y s, seen through
		// exp(-sigT s). The in-scatter integral is (exp(-a) - exp(-(a + k d))) / k with a = sigT zc / m
		// and k = sigT (1 - dir.y / m): both exponents stay <= 0 while the ray is in the water, so it
		// can't overflow looking up through deep water (exp(-a) (1 - exp(-k d)) / k does, and the
		// Inf / NaN would stick in the TAA history)
		let sunE = frame.sunColor * 0.96;
		let ambE = frame.skyIrradiance * PI * 0.9;

		let bb = sigS * 0.035;
		let msAlb = bb * 1.3 / ( sigA + bb );
		let inSun = sunE * ( sigS * phase + msAlb * sigT * ( 1.0 / PI ) ) * _uwLit( mu, sigT, zc, dir.y, dist );
		let inAmb = ambE * ( sigS * ( 1.0 / ( 4.0 * PI ) ) + msAlb * sigT * ( 1.0 / PI ) ) * _uwLit( 0.8, sigT, zc, dir.y, dist );

		// caustic light shafts and the torch beam: the half resolution march (underwaterShafts), depth-aware
		// upsampled (bilinear weights times the view distance similarity)
		var extra = vec3f( 0.0 );
		if ( underwaterParams.hasShafts > 0.5 ) {
			let ls = vec2i( textureDimensions( underwaterShaftTex ) );
			let pa = uv * vec2f( ls ) - 0.5;
			let q0 = floor( pa );
			let fr = pa - q0;
			var acc = vec3f( 0.0 );
			var wSum = 1e-6;
			for ( var k = 0; k < 4; k++ ) {
				let o = vec2i( k & 1, k >> 1u );
				let sm = textureLoad( underwaterShaftTex, clamp( vec2i( q0 ) + o, vec2i( 0 ), ls - 1 ), 0 );
				let wb = select( 1.0 - fr.x, fr.x, o.x == 1 ) * select( 1.0 - fr.y, fr.y, o.y == 1 );
				let rel = abs( sm.w - dist ) / max( dist, 0.5 );
				let wt = wb / pow2( rel * 10.0 + 1.0 ) + 1e-5;
				acc += sm.rgb * wt;
				wSum += wt;
			}
			extra = acc / wSum;
		}

		let T = exp( - sigT * dist );
		result = base * T + inSun + inAmb + extra;
	}

	// meniscus contact line and bright rim
	let line = smoothstep( 2.0, 0.0, lineDist );
	let rim = smoothstep( bandW, bandW * 0.4, lineDist ) * smoothstep( 0.5, 2.5, lineDist );
	let withLine = result * ( 1.0 - line * 0.55 ) + rim * 0.15 * ( frame.skyIrradiance * 2.5 + frame.sunColor * 0.02 );
	return vec4f( withLine, 1.0 );
}
`}},hl=[60,300,180,240,120,0],gl=[0,.5,.25,.75],_l=class{constructor(e,t,{samples:n=16,depthIsColor:r=!1}={}){this.depthTexture=e,this.depthIsColor=r,this.camera=t,this.resolutionScale=1,this.useTemporalFiltering=!1,this.uniforms=new tr(`GTAOParams`,{proj:[`mat4x4f`,new j],invProj:[`mat4x4f`,new j],resolution:[`vec2f`,new E],radius:[`f32`,.25],thickness:[`f32`,1],distanceExponent:[`f32`,1],distanceFallOff:[`f32`,1],scale:[`f32`,1],temporalDirection:[`f32`,0],temporalOffset:[`f32`,0],resolutionScaleU:[`f32`,0]},{label:`gtao`});let i=this.uniforms.fields;this.radius=i.radius,this.thickness=i.thickness,this.distanceExponent=i.distanceExponent,this.distanceFallOff=i.distanceFallOff,this.scale=i.scale,this.samples={value:n},this.target=new Jn(1,1,{colors:[`r8unorm`],label:`GTAO.AO`}),this.noiseTexture=vl(),this._currentSamples=-1,this._pass=null,this._frame=0,this._jp=new j}get texture(){return this.target.texture}getTextureNode(){return this.target.texture}setSize(e,t){e=Math.round(this.resolutionScale*e),t=Math.round(this.resolutionScale*t),this.uniforms.fields.resolutionScaleU.value=this.resolutionScale,this.uniforms.fields.resolution.value.set(e,t),this.target.setSize(e,t)}_build(){let e=this.samples.value,t=e<30?3:5,n=Math.ceil(e/t);this._pass=new Zi({label:`GTAO`,colorFormats:[`r8unorm`],bindings:{gtao:{uniform:this.uniforms},gtaoDepth:{texture:()=>this.depthTexture},gtaoNoise:{texture:this.noiseTexture}},code:`
const GTAO_DIRECTIONS: i32 = ${t};
const GTAO_STEPS: i32 = ${n};

// (a colour depth copy may mark texels negative: under the water, no AO wanted; see PostFX)
fn gtaoSampleDepthRaw( uv: vec2f ) -> f32 {
	let s = vec2i( textureDimensions( gtaoDepth ) );
	return textureLoad( gtaoDepth, clamp( vec2i( floor( uv * vec2f( s ) ) ), vec2i( 0 ), s - 1 ), 0 )${this.depthIsColor?`.x`:``};
}
fn gtaoSampleDepth( uv: vec2f ) -> f32 { return abs( gtaoSampleDepthRaw( uv ) ); }
fn gtaoLoad( p: vec2i ) -> f32 {
	let s = vec2i( textureDimensions( gtaoDepth ) );
	return abs( textureLoad( gtaoDepth, clamp( p, vec2i( 0 ), s - 1 ), 0 )${this.depthIsColor?`.x`:``} );
}
// three's getViewPosition (WebGPU coordinate system)
fn gtaoViewPosition( uv: vec2f, depth: f32 ) -> vec3f {
	let sp = vec2f( uv.x, 1.0 - uv.y ) * 2.0 - 1.0;
	let v = gtao.invProj * vec4f( sp, depth, 1.0 );
	return v.xyz / v.w;
}
fn gtaoScreenFromClip( c: vec4f ) -> vec2f {
	let s = c.xy / c.w * 0.5 + 0.5;
	return vec2f( s.x, 1.0 - s.y );
}
// three's getNormalFromDepth
fn gtaoNormalFromDepth( uv: vec2f ) -> vec3f {
	let size = vec2f( textureDimensions( gtaoDepth ) );
	let p = vec2i( uv * size );
	let c0 = gtaoLoad( p );
	let l2 = gtaoLoad( p - vec2i( 2, 0 ) ); let l1 = gtaoLoad( p - vec2i( 1, 0 ) );
	let r1 = gtaoLoad( p + vec2i( 1, 0 ) ); let r2 = gtaoLoad( p + vec2i( 2, 0 ) );
	let b2 = gtaoLoad( p + vec2i( 0, 2 ) ); let b1 = gtaoLoad( p + vec2i( 0, 1 ) );
	let t1 = gtaoLoad( p - vec2i( 0, 1 ) ); let t2 = gtaoLoad( p - vec2i( 0, 2 ) );
	let dl = abs( ( 2.0 * l1 - l2 ) - c0 );
	let dr = abs( ( 2.0 * r1 - r2 ) - c0 );
	let db = abs( ( 2.0 * b1 - b2 ) - c0 );
	let dt = abs( ( 2.0 * t1 - t2 ) - c0 );
	let ce = gtaoViewPosition( uv, c0 );
	let dpdx = select( - ce + gtaoViewPosition( uv + vec2f( 1.0 / size.x, 0.0 ), r1 ), ce - gtaoViewPosition( uv - vec2f( 1.0 / size.x, 0.0 ), l1 ), dl < dr );
	let dpdy = select( - ce + gtaoViewPosition( uv - vec2f( 0.0, 1.0 / size.y ), t1 ), ce - gtaoViewPosition( uv + vec2f( 0.0, 1.0 / size.y ), b1 ), db < dt );
	return normalize( cross( dpdx, dpdy ) );
}
fn gtaoRand( uv: vec2f ) -> f32 {
	let dt = dot( uv, vec2f( 12.9898, 78.233 ) );
	let sn = dt - PI * floor( dt / PI );
	return fract( sin( sn ) * 43758.5453 );
}

fn fragment( in: FSIn ) -> vec4f {
	let uvNode = in.uv;
	// Sidestep the nearest-rounding during depth access for the unjittered center pixel to avoid banding
	var depth: f32;
	if ( gtao.resolutionScaleU < 1.0 ) {
		let g = abs( textureGather( ${this.depthIsColor?`0, `:``}gtaoDepth, smpNearestClamp, uvNode ) );
		depth = min( min( g.x, g.y ), min( g.z, g.w ) );
	} else {
		depth = gtaoSampleDepth( uvNode );
	}
	// nothing there (sky: the depth is reversed-Z, 0 at infinity): unoccluded, and never shown
	if ( depth <= 0.0 || gtaoSampleDepthRaw( uvNode ) < 0.0 ) { return vec4f( 1.0 ); }
	let viewPosition = gtaoViewPosition( uvNode, depth );
	let viewNormal = gtaoNormalFromDepth( uvNode );
	let radius = gtao.radius;
	let invRadius = 1.0 / radius;
	let viewDir = normalize( - viewPosition );
	let clipPosition = gtao.proj * vec4f( viewPosition, 1.0 );

	// 5x5 magic square rotation noise (nearest, repeat)
	let noiseRes = vec2f( textureDimensions( gtaoNoise ) );
	let noiseUv = vec2f( uvNode.x, 1.0 - uvNode.y ) * ( gtao.resolution / noiseRes );
	let nt = vec2i( floor( fract( noiseUv ) * noiseRes ) );
	let noiseTexel = textureLoad( gtaoNoise, nt, 0 );
	let randomVec = noiseTexel.xyz * 2.0 - 1.0;
	let tangent = normalize( vec3f( randomVec.xy, 0.0 ) );
	let bitangent = vec3f( - tangent.y, tangent.x, 0.0 );
	let kernelMatrix = mat3x3f( tangent, bitangent, vec3f( 0.0, 0.0, 1.0 ) );

	let invSteps = 1.0 / f32( GTAO_STEPS );
	var ao = 0.0;
	// Per-step phase jitter for spatio-temporal decorrelation.
	let noiseJitterIdx = gtao.temporalDirection * 0.02;
	let stepJitter = interleavedGradientNoise( in.pos.xy + gtao.temporalOffset ) + gtaoRand( ( uvNode + noiseJitterIdx ) * 2.0 - 1.0 );

	// Each iteration analyzes one vertical "slice" of the 3D space around the fragment.
	for ( var i = 0; i < GTAO_DIRECTIONS; i++ ) {
		let angle = f32( i ) / f32( GTAO_DIRECTIONS ) * PI + gtao.temporalDirection;
		let sampleDir = kernelMatrix * vec3f( cos( angle ), sin( angle ), 0.0 );
		let clipDirRadius = gtao.proj * vec4f( sampleDir, 0.0 ) * radius;
		let sliceBitangent = normalize( cross( sampleDir, viewDir ) );
		let sliceTangent = cross( sliceBitangent, viewDir );
		// Project the view normal onto the slice plane (remove component along sliceBitangent).
		// The unnormalized length is the foreshortening weight applied at slice integration.
		// (Activision GTAO paper, Section 3.2 "Per-pixel sampling".)
		let projNRaw = viewNormal - sliceBitangent * dot( viewNormal, sliceBitangent );
		let projNLen = length( projNRaw );
		let projN = projNRaw / max( projNLen, 0.0001 );
		// gamma: angle of projN within the slice plane, signed by the tangent direction.
		let nSin = dot( projN, sliceTangent );
		let nCos = clamp( dot( projN, viewDir ), 0.0, 1.0 );
		let signNSin = select( -1.0, 1.0, nSin >= 0.0 );
		let angleN = signNSin * acos( nCos );
		let tangentToNormalInSlice = cross( projN, sliceBitangent );
		let cosHorizon = dot( viewDir, tangentToNormalInSlice );
		var cosHorizons = vec2f( cosHorizon, - cosHorizon );
		// For each slice, the inner loop performs ray marching to find the horizons.
		for ( var j = 0; j < GTAO_STEPS; j++ ) {
			// Quadratic step distribution ( sampleDist = t^2 ) concentrates samples in the
			// near-field. (Blender's Eevee adaptation)
			let t = ( f32( j ) + 1.0 + stepJitter ) * invSteps;
			let sampleDist = t * t;
			let clipOffset = clipDirRadius * sampleDist;
			// The loop marches in two opposite directions (x and y) along the slice's line to find the horizon on both sides.
			// x
			let sampleScreenPositionX = gtaoScreenFromClip( clipPosition + clipOffset );
			let sampleDepthX = gtaoSampleDepth( sampleScreenPositionX );
			let viewDeltaX = gtaoViewPosition( sampleScreenPositionX, sampleDepthX ) - viewPosition;
			let lenX = length( viewDeltaX );
			// Manual normalize guards against zero-length delta.
			let sHX = dot( viewDir, viewDeltaX ) / max( lenX, 0.0001 );
			// Sphere falloff: ( dist / radius )^2 fades the sample's horizon contribution
			// back toward the prior horizon as it approaches the radius boundary.
			// (squared variant of the paper's near-field attenuation;
			// Activision GTAO paper, Section 4.3 "Bounding the sampling area")
			let distFacX = min( lenX * invRadius, 1.0 );
			let distFacSqX = distFacX * distFacX;
			if ( abs( viewDeltaX.z ) < gtao.thickness ) {
				cosHorizons.x = mix( max( cosHorizons.x, sHX ), cosHorizons.x, distFacSqX );
			}
			// y
			let sampleScreenPositionY = gtaoScreenFromClip( clipPosition - clipOffset );
			let sampleDepthY = gtaoSampleDepth( sampleScreenPositionY );
			let viewDeltaY = gtaoViewPosition( sampleScreenPositionY, sampleDepthY ) - viewPosition;
			let lenY = length( viewDeltaY );
			let sHY = dot( viewDir, viewDeltaY ) / max( lenY, 0.0001 );
			let distFacY = min( lenY * invRadius, 1.0 );
			let distFacSqY = distFacY * distFacY;
			if ( abs( viewDeltaY.z ) < gtao.thickness ) {
				cosHorizons.y = mix( max( cosHorizons.y, sHY ), cosHorizons.y, distFacSqY );
			}
		}
		// Cosine-weighted inner integral, closed-form (Activision GTAO paper, Eq. 7).
		// Per horizon h_i:    term_i = -cos( 2 h_i - gamma ) + cos( gamma ) + 2 h_i sin( gamma )
		// The 0.25 factor is 1/2 (integral normalization) x 1/2 (averaging the two horizons).
		// In this slice setup sliceTangent = cross( sliceBitangent, viewDir ) works out
		// opposite to sampleDir, so the +sampleDir samples (cosHorizons.x) live on the
		// -T side of the slice and -sampleDir samples (cosHorizons.y) on the +T side.
		// gamma is signed by +T (sliceTangent), so hPos must read from cosHorizons.y.
		let hPos = acos( clamp( cosHorizons.y, -1.0, 1.0 ) );
		let hNeg = - acos( clamp( cosHorizons.x, -1.0, 1.0 ) );
		let termPos = - cos( hPos * 2.0 - angleN ) + nCos + hPos * 2.0 * nSin;
		let termNeg = - cos( hNeg * 2.0 - angleN ) + nCos + hNeg * 2.0 * nSin;
		let a = ( termPos + termNeg ) * 0.25;
		// |projN| is the foreshortening weight from the per-slice normal projection.
		ao += projNLen * a;
	}
	ao = clamp( ao / f32( GTAO_DIRECTIONS ), 0.0, 1.0 );
	ao = pow( ao, gtao.scale );
	return vec4f( ao, 0.0, 0.0, 1.0 );
}
`}),this._currentSamples=e}render(){let e=this.uniforms.fields;if(this.useTemporalFiltering===!0){let t=this._frame++;e.temporalDirection.value=hl[t%6]/360,e.temporalOffset.value=gl[t%4]}else e.temporalDirection.value=0,e.temporalOffset.value=1;this.samples.value!==this._currentSamples&&this._build();let t=Jr.fields,n=t.jitter.value;this._jp.makeTranslation(n.x,n.y,0).multiply(t.proj.value),e.proj.value.copy(this._jp),e.invProj.value.copy(this._jp).invert(),this._pass.render({colorViews:[this.target.texture],clear:[1,1,1,1]})}};function vl(e=5){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=yl(t),r=n.length,i=new Uint8Array(r*4);for(let e=0;e<r;++e){let t=n[e],a=2*Math.PI*t/r,o=new k(Math.cos(a),Math.sin(a),0).normalize();i[e*4]=(o.x*.5+.5)*255,i[e*4+1]=(o.y*.5+.5)*255,i[e*4+2]=127,i[e*4+3]=255}return new qn({label:`GTAO.noise`,width:t,height:t,format:`rgba8unorm`,data:i,sampler:`nearestRepeat`})}function yl(e){let t=Math.floor(e)%2==0?Math.floor(e)+1:Math.floor(e),n=t*t,r=Array(n).fill(0),i=Math.floor(t/2),a=t-1;for(let e=1;e<=n;){if(i===-1&&a===t?(a=t-2,i=0):(a===t&&(a=0),i<0&&(i=t-1)),r[i*t+a]!==0){a-=2,i++;continue}r[i*t+a]=e++,a++,i--}return r}var bl=[0,0,0,0],xl=`
fn aaIn( uv: vec2f ) -> vec3f { return textureSampleLevel( aaSrc, smpLinearClamp, uv, 0.0 ).rgb; }
// display-like value for edge detection: exposed, Reinhard on the max channel, square root
fn aaP( c: vec3f ) -> vec3f {
	let e = max( c, vec3f( 0.0 ) ) * aaExposure[ 0 ] * frame.exposure;
	return sqrt( e / ( 1.0 + max( e.r, max( e.g, e.b ) ) ) );
}
fn aaLuma( uv: vec2f ) -> f32 { return dot( aaP( aaIn( uv ) ), vec3f( 0.3, 0.59, 0.11 ) ); }
`,Sl=class{constructor({src:e,exposure:t}){this.src=e,this.exposure=t,this.edges=new Jn(1,1,{colors:[`rgba8unorm`],label:`smaaEdges`}),this.weights=new Jn(1,1,{colors:[`rgba8unorm`],label:`smaaWeights`}),this.area=null,this.search=null,this._passes=null,this._load()}async _load(){let e=async(e,t)=>{let n=await pa(new Uint8Array(await(await fetch(`https://dgreenheck.github.io/tidewater/textures/smaa/`+e)).arrayBuffer()),`image/png`);return new qn({label:t,width:n.width,height:n.height,format:`rgba8unorm`,data:n.data})};try{[this.area,this.search]=await Promise.all([e(`area.png`,`smaaArea`),e(`search.png`,`smaaSearch`)])}catch(e){console.warn(`SMAA textures failed to load`,e)}}_build(){let e={aaSrc:{texture:this.src},aaExposure:{storage:this.exposure,access:`read`}},t=new Zi({label:`AA none`,colorFormats:[`rgba16float`],bindings:{aaSrc:{texture:this.src}},code:`fn fragment( in: FSIn ) -> vec4f { return textureSampleLevel( aaSrc, smpLinearClamp, in.uv, 0.0 ); }`}),n=new Zi({label:`FXAA`,colorFormats:[`rgba16float`],bindings:e,code:xl+`
fn fragment( in: FSIn ) -> vec4f {
	var FXAA_STEPS = array<f32, 6>( 1.0, 1.5, 2.0, 2.0, 2.0, 4.0 );
	let uv = in.uv;
	let ts = 1.0 / vec2f( textureDimensions( aaSrc ) );
	let m = aaLuma( uv );
	let n = aaLuma( uv + ts * vec2f( 0.0, -1.0 ) ); let e = aaLuma( uv + ts * vec2f( 1.0, 0.0 ) );
	let s = aaLuma( uv + ts * vec2f( 0.0, 1.0 ) ); let w = aaLuma( uv + ts * vec2f( -1.0, 0.0 ) );
	let ne = aaLuma( uv + ts * vec2f( 1.0, -1.0 ) ); let nw = aaLuma( uv + ts * vec2f( -1.0, -1.0 ) );
	let se = aaLuma( uv + ts * vec2f( 1.0, 1.0 ) ); let sw = aaLuma( uv + ts * vec2f( -1.0, 1.0 ) );
	let highest = max( max( max( s, e ), max( n, w ) ), m );
	let lowest = min( min( min( s, e ), min( n, w ) ), m );
	let contrast = highest - lowest;
	if ( contrast < max( 0.0312, 0.063 * highest ) ) { return vec4f( aaIn( uv ), 1.0 ); }

	// sub-pixel blend
	var f = ( 2.0 * ( s + e + n + w ) + ( se + sw + ne + nw ) ) / 12.0;
	f = clamp( abs( f - m ) / max( contrast, 1e-6 ), 0.0, 1.0 );
	let bf = smoothstep( 0.0, 1.0, f );
	let pixelBlend = bf * bf;

	// edge orientation and the side the edge lies on
	let horizontal = abs( s + n - 2.0 * m ) * 2.0 + abs( se + ne - 2.0 * e ) + abs( sw + nw - 2.0 * w );
	let vertical = abs( e + w - 2.0 * m ) * 2.0 + abs( se + sw - 2.0 * s ) + abs( ne + nw - 2.0 * n );
	let isH = horizontal >= vertical;
	let pL = select( e, s, isH ); let nL = select( w, n, isH );
	let pG = abs( pL - m ); let nG = abs( nL - m );
	var pixelStep = select( ts.x, ts.y, isH );
	var oppL = pL; var grad = pG;
	if ( pG < nG ) { pixelStep = - pixelStep; oppL = nL; grad = nG; }

	// walk along the edge both ways to its ends
	var uvEdge = uv;
	var edgeStep = vec2f( 0.0, ts.y );
	if ( isH ) { uvEdge.y += pixelStep * 0.5; edgeStep = vec2f( ts.x, 0.0 ); } else { uvEdge.x += pixelStep * 0.5; }
	let edgeL = ( m + oppL ) * 0.5;
	let gt = grad * 0.25;
	var puv = uvEdge + edgeStep * FXAA_STEPS[ 0 ];
	var pD = aaLuma( puv ) - edgeL;
	var pEnd = abs( pD ) >= gt;
	for ( var i = 1; i < 6 && ! pEnd; i++ ) { puv += edgeStep * FXAA_STEPS[ i ]; pD = aaLuma( puv ) - edgeL; pEnd = abs( pD ) >= gt; }
	if ( ! pEnd ) { puv += edgeStep * 8.0; }
	var nuv = uvEdge - edgeStep * FXAA_STEPS[ 0 ];
	var nD = aaLuma( nuv ) - edgeL;
	var nEnd = abs( nD ) >= gt;
	for ( var i = 1; i < 6 && ! nEnd; i++ ) { nuv -= edgeStep * FXAA_STEPS[ i ]; nD = aaLuma( nuv ) - edgeL; nEnd = abs( nD ) >= gt; }
	if ( ! nEnd ) { nuv -= edgeStep * 8.0; }
	let pDist = select( puv.y - uv.y, puv.x - uv.x, isH );
	let nDist = select( uv.y - nuv.y, uv.x - nuv.x, isH );
	let shortest = min( pDist, nDist );
	let deltaSign = select( nD >= 0.0, pD >= 0.0, pDist <= nDist );
	let edgeBlend = select( 0.5 - shortest / ( pDist + nDist ), 0.0, deltaSign == ( m - edgeL >= 0.0 ) );

	let fb = max( pixelBlend, edgeBlend );
	var fuv = uv;
	if ( isH ) { fuv.y += pixelStep * fb; } else { fuv.x += pixelStep * fb; }
	return vec4f( aaIn( fuv ), 1.0 );
}
`});this._passes={none:t,fxaa:n}}_buildSMAA(){let e=new Zi({label:`SMAA edges`,colorFormats:[`rgba8unorm`],bindings:{aaSrc:{texture:this.src},aaExposure:{storage:this.exposure,access:`read`}},code:xl+`
fn smaaDelta( a: vec3f, b: vec3f ) -> f32 { let t = abs( a - b ); return max( t.r, max( t.g, t.b ) ); }
fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let px = 1.0 / vec2f( textureDimensions( aaSrc ) );
	let C = aaP( aaIn( uv ) );
	var delta = vec4f( smaaDelta( C, aaP( aaIn( uv + vec2f( - px.x, 0.0 ) ) ) ), smaaDelta( C, aaP( aaIn( uv + vec2f( 0.0, - px.y ) ) ) ), 0.0, 0.0 );
	var edges = step( vec2f( 0.1 ), delta.xy );
	if ( dot( edges, vec2f( 1.0 ) ) == 0.0 ) { return vec4f( 0.0 ); }
	delta.z = smaaDelta( C, aaP( aaIn( uv + vec2f( px.x, 0.0 ) ) ) );
	delta.w = smaaDelta( C, aaP( aaIn( uv + vec2f( 0.0, px.y ) ) ) );
	var maxDelta = max( max( delta.x, delta.y ), max( delta.z, delta.w ) );
	let dLL = smaaDelta( C, aaP( aaIn( uv + vec2f( - 2.0 * px.x, 0.0 ) ) ) );
	let dTT = smaaDelta( C, aaP( aaIn( uv + vec2f( 0.0, - 2.0 * px.y ) ) ) );
	maxDelta = max( maxDelta, max( dLL, dTT ) );
	// local contrast adaptation
	edges *= step( vec2f( 0.5 * maxDelta ), delta.xy );
	return vec4f( edges, 0.0, 0.0 );
}
`}),t=new Zi({label:`SMAA weights`,colorFormats:[`rgba8unorm`],bindings:{aaEdges:{texture:()=>this.edges.texture},aaArea:{texture:()=>this.area},aaSearch:{texture:()=>this.search}},code:`
const SMAA_STEPS: i32 = 8;
fn smaaE( uv: vec2f ) -> vec2f { return textureSampleLevel( aaEdges, smpLinearClamp, uv, 0.0 ).rg; }
fn smaaSearchLength( e: vec2f, bias: f32, scale: f32 ) -> f32 {
	return 255.0 * textureSampleLevel( aaSearch, smpNearestClamp, vec2f( bias + e.x * scale, e.y ), 0.0 ).r;
}
fn smaaArea( dist: vec2f, e1: f32, e2: f32, offset: f32 ) -> vec2f {
	let ps = vec2f( 1.0 / 160.0, 1.0 / 560.0 );
	var tc = ps * ( 16.0 * round( 4.0 * vec2f( e1, e2 ) ) + dist ) + 0.5 * ps;
	tc.y += offset / 7.0;
	return textureSampleLevel( aaArea, smpLinearClamp, tc, 0.0 ).rg;
}
fn smaaXLeft( tc: vec2f, end: f32, inv: vec2f ) -> f32 {
	var e = vec2f( 0.0, 1.0 ); var c = tc;
	for ( var i = 0; i < SMAA_STEPS; i++ ) {
		e = smaaE( c ); c.x -= 2.0 * inv.x;
		if ( c.x <= end || e.y <= 0.8281 || e.x != 0.0 ) { break; }
	}
	c.x += 0.25 * inv.x + inv.x + 2.0 * inv.x;
	return c.x - inv.x * smaaSearchLength( e, 0.0, 0.5 );
}
fn smaaXRight( tc: vec2f, end: f32, inv: vec2f ) -> f32 {
	var e = vec2f( 0.0, 1.0 ); var c = tc;
	for ( var i = 0; i < SMAA_STEPS; i++ ) {
		e = smaaE( c ); c.x += 2.0 * inv.x;
		if ( c.x >= end || e.y <= 0.8281 || e.x != 0.0 ) { break; }
	}
	c.x -= 0.25 * inv.x + inv.x + 2.0 * inv.x;
	return c.x + inv.x * smaaSearchLength( e, 0.5, 0.5 );
}
fn smaaYUp( tc: vec2f, end: f32, inv: vec2f ) -> f32 {
	var e = vec2f( 1.0, 0.0 ); var c = tc;
	for ( var i = 0; i < SMAA_STEPS; i++ ) {
		e = smaaE( c ); c.y -= 2.0 * inv.y;
		if ( c.y <= end || e.x <= 0.8281 || e.y != 0.0 ) { break; }
	}
	c.y += 0.25 * inv.y + inv.y + 2.0 * inv.y;
	return c.y - inv.y * smaaSearchLength( e.yx, 0.0, 0.5 );
}
fn smaaYDown( tc: vec2f, end: f32, inv: vec2f ) -> f32 {
	var e = vec2f( 1.0, 0.0 ); var c = tc;
	for ( var i = 0; i < SMAA_STEPS; i++ ) {
		e = smaaE( c ); c.y += 2.0 * inv.y;
		if ( c.y >= end || e.x <= 0.8281 || e.y != 0.0 ) { break; }
	}
	c.y -= 0.25 * inv.y + inv.y + 2.0 * inv.y;
	return c.y + inv.y * smaaSearchLength( e.yx, 0.5, 0.5 );
}
fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let inv = 1.0 / vec2f( textureDimensions( aaEdges ) );
	let pix = uv / inv;
	let o0 = vec4f( uv, uv ) + vec4f( inv, inv ) * vec4f( -0.25, -0.125, 1.25, -0.125 );
	let o1 = vec4f( uv, uv ) + vec4f( inv, inv ) * vec4f( -0.125, -0.25, -0.125, 1.25 );
	let o2 = vec4f( o0.xz, o1.yw ) + vec4f( -2.0, 2.0, -2.0, 2.0 ) * vec4f( inv.xx, inv.yy ) * f32( SMAA_STEPS );
	var w = vec4f( 0.0 );
	let e = smaaE( uv );
	if ( e.y > 0.0 ) {
		// edge at north: distances to its ends left and right, and the crossing edges there
		let xl = smaaXLeft( o0.xy, o2.x, inv );
		let e1 = textureSampleLevel( aaEdges, smpLinearClamp, vec2f( xl, o1.y ), 0.0 ).r;
		let xr = smaaXRight( o0.zw, o2.y, inv );
		let d = vec2f( xl, xr ) / inv.x - pix.x;
		let e2 = textureSampleLevel( aaEdges, smpLinearClamp, vec2f( xr + inv.x, o1.y ), 0.0 ).r;
		let a = smaaArea( sqrt( abs( d ) ), e1, e2, 0.0 );
		w = vec4f( a, w.zw );
	}
	if ( e.x > 0.0 ) {
		// edge at west: up and down
		let yu = smaaYUp( o1.xy, o2.z, inv );
		let e1 = textureSampleLevel( aaEdges, smpLinearClamp, vec2f( o0.x, yu ), 0.0 ).g;
		let yd = smaaYDown( o1.zw, o2.w, inv );
		let d = vec2f( yu, yd ) / inv.y - pix.y;
		let e2 = textureSampleLevel( aaEdges, smpLinearClamp, vec2f( o0.x, yd + inv.y ), 0.0 ).g;
		let a = smaaArea( sqrt( abs( d ) ), e1, e2, 0.0 );
		w = vec4f( w.xy, a );
	}
	return w;
}
`}),n=new Zi({label:`SMAA blend`,colorFormats:[`rgba16float`],bindings:{aaSrc:{texture:this.src},aaWeights:{texture:()=>this.weights.texture}},code:`
fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let inv = 1.0 / vec2f( textureDimensions( aaWeights ) );
	let w0 = textureSampleLevel( aaWeights, smpLinearClamp, uv, 0.0 );
	let a = vec4f( w0.x, textureSampleLevel( aaWeights, smpLinearClamp, uv + vec2f( 0.0, inv.y ), 0.0 ).y,
		w0.z, textureSampleLevel( aaWeights, smpLinearClamp, uv + vec2f( inv.x, 0.0 ), 0.0 ).w );
	let C = textureSampleLevel( aaSrc, smpLinearClamp, uv, 0.0 );
	if ( dot( a, vec4f( 1.0 ) ) < 1e-5 ) { return C; }
	// the line with the largest weight through each direction; the stronger direction wins
	var off = vec2f( select( - a.z, a.w, a.w > a.z ), select( - a.x, a.y, a.y > a.x ) );
	if ( abs( off.x ) > abs( off.y ) ) { off.y = 0.0; } else { off.x = 0.0; }
	let Cop = textureSampleLevel( aaSrc, smpLinearClamp, uv + sign( off ) * inv, 0.0 );
	return mix( C, Cop, max( abs( off.x ), abs( off.y ) ) );
}
`});Object.assign(this._passes,{edges:e,weights:t,blend:n}),this._smaa=!0}render(e,t){this._passes||this._build();let n=this._passes;if(e===`smaa`&&this.area&&this.search){this._smaa||this._buildSMAA();let e=typeof this.src==`function`?this.src():this.src;this.edges.setSize(e.width,e.height),this.weights.setSize(e.width,e.height),n.edges.render({colorViews:[this.edges.texture],clear:bl}),n.weights.render({colorViews:[this.weights.texture],clear:bl}),n.blend.render({colorViews:[t],clear:bl})}else e===`fxaa`||e===`smaa`?n.fxaa.render({colorViews:[t],clear:bl}):n.none.render({colorViews:[t],clear:bl})}},Cl=[0,0,0,0];function wl(e,t){let n=1,r=0;for(;e>0;)n/=t,r+=e%t*n,e=Math.floor(e/t);return r}var Tl=class{static DEBUG_VIEWS=[`Off`,`Locks (green: holding, blue: new)`,`Luma instability (red)`,`Clamped (red) / kept (green)`,`New frame weight`,`Motion (px / frame)`,`Resampling blur (blue)`,`Still pixels kept (yellow)`];constructor(e,t,n,r,i=null,a=null){this.beauty=e,this.depthTexture=t,this.velocityTexture=n,this.waterMaskTexture=i,this.camera=r,this.exposure=a||new Xn({label:`taauExposure`,count:1,type:`f32`,data:new Float32Array([1])}),this.uniforms=new tr(`TAAUParams`,{prevInvViewProj:[`mat4x4f`,new j],jitterOffset:[`vec2f`,new E],cameraNearFar:[`vec2f`,new E(.1,1e3)],depthThreshold:[`f32`,5e-4],edgeDepthDiff:[`f32`,.001],hasWaterMask:[`f32`,+!!i],jitterPhases:[`f32`,8],reset:[`f32`,1],debugView:[`f32`,0],boxStill:[`f32`,3],boxMotion:[`f32`,1],maxAccumulation:[`f32`,2],motionAccumulation:[`f32`,10],blurComp:[`f32`,.5],locks:[`f32`,1],instability:[`f32`,1],lockThreshold:[`f32`,1.05],staticKeep:[`f32`,1]},{label:`taau`}),this.settings=this.uniforms.fields,this.jitterPhaseOverride=4,this.jitterScale=.5,this.jitterMoving=.35,this._camMotion=0,this._camPrev=null,this.debugView=0;let o=this.uniforms.fields;this._jitterOffset=o.jitterOffset,this._jitterIndex=0,this._outW=1;let s=()=>({colors:[{format:`rgba16float`,name:`color`},{format:`rgba16float`,name:`lock`},{format:`rgba8unorm`,name:`lumaHistory`}],label:`taauHistory`});this.history=[new Jn(1,1,s()),new Jn(1,1,s())],this._cur=0,this._prevDepth=new qn({label:`taauPrevDepth`,width:1,height:1,format:`depth32float`,usage:[`sample`,`copyDst`]}),this._hasPrevInvVP=!1,this._needsRestart=!0,this._build()}get texture(){return this.history[this._cur].textures[0]}get output(){return this.debugView>0&&this._debugTarget?this._debugTarget.texture:this.texture}getTextureNode(){return this.texture}setSize(e,t){let n=this.history[0].setSize(e,t);this.history[1].setSize(e,t),this._outW=e,n&&(this._needsRestart=!0)}_beautyTexture(){return typeof this.beauty==`function`?this.beauty():this.beauty}jitter(){let e=this._beautyTexture(),t=e&&e.width?this._outW/e.width:1,n=this.jitterPhaseOverride||Math.max(1,Math.ceil(8*t*t));this.uniforms.fields.jitterPhases.value=n;let r=this._jitterIndex%n,i=this.jitterScale*(1+(this.jitterMoving-1)*this._cameraMotion());this.jitterNow=i;let a=(wl(r+1,2)-.5)*i,o=(wl(r+1,3)-.5)*i;return this._jitterOffset.value.set(a,o),[a,o]}_cameraMotion(){let e=this.camera&&this.camera.matrixWorld;if(!e)return 0;let t=e.elements,n=[t[12],t[13],t[14],t[8],t[9],t[10]],r=0;if(this._camPrev){let e=this._camPrev,t=Math.hypot(n[0]-e[0],n[1]-e[1],n[2]-e[2]),i=Math.hypot(n[3]-e[3],n[4]-e[4],n[5]-e[5]);r=Math.min(1,Math.max((t-.002)/.008,(i-5e-4)/.0015)),r=Math.max(0,r)}return this._camPrev=n,this._camMotion=r>this._camMotion?r:this._camMotion+(r-this._camMotion)*.15,this._camMotion}clearViewOffset(){this._jitterIndex=(this._jitterIndex+1)%1024}_build(){let e=()=>this._beautyTexture(),t=t=>({taau:{uniform:this.uniforms},taauBeauty:{texture:e},taauDepth:{texture:()=>this.depthTexture},taauPrevDepth:{texture:()=>this._prevDepth},taauVelocity:{texture:()=>this.velocityTexture},taauMask:{texture:()=>this.waterMaskTexture||this.velocityTexture},taauHistory:{texture:()=>this.history[t].textures[0]},taauLock:{texture:()=>this.history[t].textures[1]},taauLumaHistory:{texture:()=>this.history[t].textures[2]},taauExposure:{storage:this.exposure,access:`read`}}),n=`
const TAAU_EPS = 1e-3;
const TAAU_LANCZOS_WEIGHT_SCALE = 1.0 / 12.0;
const TAAU_AVG_LANCZOS_WEIGHT_PER_FRAME = 0.74 / 12.0;

fn taauToYCoCg( c: vec3f ) -> vec3f {
	return vec3f( dot( c, vec3f( 0.25, 0.5, 0.25 ) ), dot( c, vec3f( 0.5, 0.0, -0.5 ) ), dot( c, vec3f( -0.25, 0.5, -0.25 ) ) );
}
fn taauFromYCoCg( c: vec3f ) -> vec3f { return vec3f( c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z ); }
// FSR2 Tonemap / InverseTonemap (max channel Reinhard)
fn taauTonemap( c: vec3f ) -> vec3f { return c / ( max( max( 0.0, c.r ), max( c.g, c.b ) ) + 1.0 ); }
fn taauTonemapInverse( c: vec3f ) -> vec3f { return c / max( 1e-4, 1.0 - max( c.r, max( c.g, c.b ) ) ); }
fn taauMinDivMax( a: f32, b: f32 ) -> f32 { let m = max( a, b ); return select( 0.0, min( a, b ) / m, m != 0.0 ); }
// Lanczos-2 of the squared distance (FSR2 Lanczos2ApproxSq)
fn taauLanczos2Sq( x2In: f32 ) -> f32 {
	let x2 = min( x2In, 4.0 );
	let a = 0.4 * x2 - 1.0;
	let b = 0.25 * x2 - 1.0;
	return ( 1.5625 * a * a - 0.5625 ) * ( b * b );
}
// luma for the lock logic (FSR2 ComputeLockInputLuma: perceived lightness of the tone mapped colour, ^1/6)
fn taauLockLuma( rgb: vec3f ) -> f32 {
	let l = luminance( taauTonemap( rgb ) );
	let p = select( pow( l, 1.0 / 3.0 ) * 116.0 - 16.0, l * ( 24389.0 / 27.0 ), l <= 216.0 / 24389.0 ) * 0.01;
	return pow( max( p, 0.0 ), 1.0 / 6.0 );
}

// Catmull-Rom history lookup with 5 bilinear taps (the 4 corner taps are dropped)
fn taauSampleHistory( uvIn: vec2f ) -> vec4f {
	let size = vec2f( textureDimensions( taauHistory ) );
	let samplePos = uvIn * size;
	let texPos1 = floor( samplePos - 0.5 ) + 0.5;
	let f = samplePos - texPos1;
	let w0 = f * ( f * ( f * -0.5 + 1.0 ) - 0.5 );
	let w1 = f * f * ( f * 1.5 - 2.5 ) + 1.0;
	let w2 = f * ( f * ( f * -1.5 + 2.0 ) + 0.5 );
	let w3 = f * f * ( f * 0.5 - 0.5 );
	let w12 = w1 + w2;
	let tp0 = ( texPos1 - 1.0 ) / size;
	let tp3 = ( texPos1 + 2.0 ) / size;
	let tp12 = ( texPos1 + w2 / w12 ) / size;
	let wa = w12.x * w0.y; let wb = w0.x * w12.y; let wc = w12.x * w12.y; let wd = w3.x * w12.y; let we = w12.x * w3.y;
	let sum = textureSampleLevel( taauHistory, smpLinearClamp, vec2f( tp12.x, tp0.y ), 0.0 ) * wa
		+ textureSampleLevel( taauHistory, smpLinearClamp, vec2f( tp0.x, tp12.y ), 0.0 ) * wb
		+ textureSampleLevel( taauHistory, smpLinearClamp, vec2f( tp12.x, tp12.y ), 0.0 ) * wc
		+ textureSampleLevel( taauHistory, smpLinearClamp, vec2f( tp3.x, tp12.y ), 0.0 ) * wd
		+ textureSampleLevel( taauHistory, smpLinearClamp, vec2f( tp12.x, tp3.y ), 0.0 ) * we;
	return max( sum / ( wa + wb + wc + wd + we ), vec4f( 0.0 ) );
}

fn taauLoadBeauty( p: vec2i ) -> vec4f {
	let s = vec2i( textureDimensions( taauBeauty ) );
	return textureLoad( taauBeauty, clamp( p, vec2i( 0 ), s - 1 ), 0 );
}

// standard (0 near .. 1 far) perspective depth of the reversed-Z buffer at p (clamped)
fn taauDepthAt( p: vec2i ) -> f32 {
	let s = vec2i( textureDimensions( taauDepth ) );
	return 1.0 - textureLoad( taauDepth, clamp( p, vec2i( 0 ), s - 1 ), 0 );
}

// last frame's depth at uv, reprojected into this frame's camera (standard perspective depth)
fn taauPreviousDepth( uv: vec2f ) -> f32 {
	let s = vec2i( textureDimensions( taauPrevDepth ) );
	let d = textureLoad( taauPrevDepth, clamp( vec2i( uv * vec2f( s ) ), vec2i( 0 ), s - 1 ), 0 );
	let pw = taau.prevInvViewProj * vec4f( uv.x * 2.0 - 1.0, 1.0 - uv.y * 2.0, d, 1.0 );
	let world = pw.xyz / pw.w;
	let viewZ = ( frame.view * vec4f( world, 1.0 ) ).z;
	let near = taau.cameraNearFar.x; let far = taau.cameraNearFar.y;
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}

fn taauInside( uv: vec2f ) -> bool { return all( uv >= vec2f( 0.0 ) ) && all( uv <= vec2f( 1.0 ) ); }

struct TaauOut { @location( 0 ) color: vec4f, @location( 1 ) lock: vec4f, @location( 2 ) lumaHistory: vec4f, DEBUG_FIELD };
@fragment fn fs( in: FSIn ) -> TaauOut {
	let uv = in.uv;
	let inSize = vec2f( textureDimensions( taauBeauty ) );
	let outSize = vec2f( textureDimensions( taauHistory ) );
	let downscale = inSize / outSize; // FSR2 DownscaleFactor (render / display)
	let exposure = taauExposure[ 0 ] * frame.exposure;

	// output pixel centre in input pixels; the input tap whose jittered sample is closest
	let pIn = uv * inSize;
	let closestTap = vec2i( round( pIn - ( vec2f( 0.5 ) + taau.jitterOffset ) ) );

	// ---- reprojection (three's TAAUNode): velocity of the nearest depth in the 3x3, disocclusion
	var closestDepth = 2.0;
	var closestPositionTexel = vec2i( 0 );
	var farthestDepth = -1.0;
	for ( var y = -1; y <= 1; y++ ) {
		for ( var x = -1; x <= 1; x++ ) {
			let neighbor = closestTap + vec2i( x, y );
			let depth = taauDepthAt( neighbor );
			if ( depth < closestDepth ) {
				closestDepth = depth;
				closestPositionTexel = neighbor;
			}
			farthestDepth = max( farthestDepth, depth );
		}
	}
	let vs = vec2i( textureDimensions( taauVelocity ) );
	let velocity = textureLoad( taauVelocity, clamp( closestPositionTexel, vec2i( 0 ), vs - 1 ), 0 ).xy;
	let historyUV = uv - velocity;
	let hrVelocity = length( velocity * outSize ); // output pixels per frame
	let isEdge = farthestDepth - closestDepth > taau.edgeDepthDiff;
	let isDisocclusion = closestDepth - taauPreviousDepth( historyUV ) > taau.depthThreshold;
	// the water surface keeps its history (its depth changes with the waves, not with occlusion)
	let ms = vec2i( textureDimensions( taauMask ) );
	let isWater = taau.hasWaterMask > 0.5 && textureLoad( taauMask, clamp( closestTap, vec2i( 0 ), ms - 1 ), 0 ).g > 0.5;
	let isExistingSample = taauInside( historyUV );
	let depthClip = select( 0.0, 1.0, isDisocclusion && ! isEdge && ! isWater );
	let isNewSample = ! isExistingSample || taau.reset > 0.5;

	// ---- history (FSR2 ReprojectHistoryColor / ReprojectHistoryLockStatus)
	var historyColor = vec3f( 0.0 );
	var lockStatus = vec2f( 0.0 );
	var temporalReactive = 0.0;
	var inMotionLastFrame = false;
	var blurPrev = 0.0;
	if ( ! isNewSample ) {
		historyColor = taauToYCoCg( min( taauSampleHistory( historyUV ).rgb * exposure, vec3f( 65504.0 ) ) );
		let ls = textureSampleLevel( taauLock, smpLinearClamp, historyUV, 0.0 );
		lockStatus = ls.xy;
		temporalReactive = sat( abs( ls.z ) );
		inMotionLastFrame = ls.z < 0.0;
		blurPrev = ls.w;
	}

	// ---- the 3x3 input taps: prepared (exposed) YCoCg colour, lock luma
	var samples: array<vec3f, 9>;
	var lumas: array<f32, 9>;
	var lumaSum = 0.0;
	for ( var i = 0; i < 9; i++ ) {
		let tap = closestTap + vec2i( i % 3 - 1, i / 3 - 1 );
		let rgb = min( max( taauLoadBeauty( tap ).rgb, vec3f( 0.0 ) ) * exposure, vec3f( 65504.0 ) );
		samples[ i ] = taauToYCoCg( rgb );
		lumas[ i ] = taauLockLuma( rgb );
		lumaSum += lumas[ i ];
	}

	// ---- new lock: the centre tap is a thin feature (FSR2 ComputeThinFeatureConfidence)
	var newLock = false;
	{
		let nucleus = lumas[ 4 ];
		var mask = 1u << 4u;
		var dMin = 3.4e38;
		var dMax = 0.0;
		for ( var i = 0; i < 9; i++ ) {
			if ( i == 4 ) { continue; }
			let l = lumas[ i ];
			let diff = max( l, nucleus ) / min( l, nucleus );
			if ( diff > 0.0 && diff < taau.lockThreshold ) { mask |= 1u << u32( i ); } else { dMin = min( dMin, l ); dMax = max( dMax, l ); }
		}
		let isRidge = nucleus > dMax || nucleus < dMin;
		let q0 = ( 1u << 0u ) | ( 1u << 1u ) | ( 1u << 3u ) | ( 1u << 4u );
		let q1 = ( 1u << 1u ) | ( 1u << 2u ) | ( 1u << 4u ) | ( 1u << 5u );
		let q2 = ( 1u << 3u ) | ( 1u << 4u ) | ( 1u << 6u ) | ( 1u << 7u );
		let q3 = ( 1u << 4u ) | ( 1u << 5u ) | ( 1u << 7u ) | ( 1u << 8u );
		newLock = isRidge && ( mask & q0 ) != q0 && ( mask & q1 ) != q1 && ( mask & q2 ) != q2 && ( mask & q3 ) != q3;
	}

	// ---- lock status (FSR2 UpdateLockStatus). The shading change luma is the local mean lock luma
	// (FSR2 reads a coarse mip of the luma)
	var thisFrameReactive = temporalReactive;
	let shadingLuma = lumaSum / 9.0;
	if ( lockStatus.y == 0.0 ) { lockStatus.y = shadingLuma; }
	let luminanceDiff = 1.0 - taauMinDivMax( lockStatus.y, shadingLuma );
	if ( newLock ) {
		lockStatus.y = shadingLuma;
		lockStatus.x = select( 1.0, 2.0, lockStatus.x != 0.0 );
	} else if ( lockStatus.x <= 1.0 ) {
		lockStatus.y = mix( lockStatus.y, shadingLuma, 0.5 );
	} else if ( luminanceDiff > 0.1 ) {
		lockStatus.x = 0.0;
	}
	thisFrameReactive = max( thisFrameReactive, sat( ( luminanceDiff - 0.1 ) * 10.0 ) );
	lockStatus.x *= 1.0 - thisFrameReactive;
	lockStatus.x *= select( 0.0, 1.0, depthClip < 0.1 );
	let lockContribution = sat( sat( sat( lockStatus.x - 1.0 ) * 4.0 ) * sat( taauMinDivMax( lockStatus.y, shadingLuma ) ) ) * taau.locks;

	// ---- this frame at the output pixel: Lanczos-2 over the 3x3 taps, and the rectification box
	// (FSR2 ComputeUpsampledColorAndWeight)
	let kernelReactive = max( thisFrameReactive, select( 0.0, 1.0, isNewSample ) );
	let maxKernelWeight = min( 1.99, 1.0 + ( 1.0 / downscale.x - 1.0 ) );
	let kernelBiasMax = maxKernelWeight * ( 1.0 - kernelReactive );
	let kernelBiasMin = max( 1.0, ( 1.0 + kernelBiasMax ) * 0.3 );
	let kernelBias = mix( kernelBiasMax, kernelBiasMin, max( 0.25 * depthClip, kernelReactive ) );
	let rectCurveBias = mix( -2.0, -3.0, sat( hrVelocity / 50.0 ) );
	var colorSum = vec3f( 0.0 );
	var weightSum = 0.0;
	var boxCenter = vec3f( 0.0 );
	var boxVec = vec3f( 0.0 );
	var boxWeight = 0.0;
	var aabbMin = vec3f( 3.4e38 );
	var aabbMax = vec3f( -3.4e38 );
	let iSize = vec2i( inSize );
	for ( var i = 0; i < 9; i++ ) {
		let tap = closestTap + vec2i( i % 3 - 1, i / 3 - 1 );
		let offset = vec2f( tap ) + vec2f( 0.5 ) + taau.jitterOffset - pIn; // sample position - output position
		let onScreen = all( tap >= vec2i( 0 ) ) && all( tap < iSize );
		let ob = offset * kernelBias;
		let w = select( 0.0, taauLanczos2Sq( dot( ob, ob ) ), onScreen );
		let c = samples[ i ];
		colorSum += c * w;
		weightSum += w;
		let bw = exp( rectCurveBias * dot( offset, offset ) );
		boxCenter += c * bw;
		boxVec += c * c * bw;
		boxWeight += bw;
		aabbMin = min( aabbMin, c );
		aabbMax = max( aabbMax, c );
	}
	boxCenter /= boxWeight;
	boxVec = sqrt( abs( boxVec / boxWeight - boxCenter * boxCenter ) );
	var upsampledWeight = select( 0.0, weightSum, weightSum > TAAU_EPS );
	var upsampled = vec3f( 0.0 );
	if ( upsampledWeight > TAAU_EPS ) {
		// deringing: the Lanczos lobes can't leave the neighbourhood's range
		upsampled = clamp( colorSum / upsampledWeight, aabbMin, aabbMax );
		upsampledWeight *= TAAU_LANCZOS_WEIGHT_SCALE;
	}

	// ---- luma instability (FSR2 ComputeLumaInstabilityFactor): the local luma returning to an older
	// value instead of the last one
	var lumaInstability = 0.0;
	var lumaHist = vec4f( 0.0 );
	var staticKeep = 0.0;
	{
		var curLuma = boxCenter.x / ( 1.0 + max( 0.0, boxCenter.x ) );
		curLuma = round( curLuma * 255.0 ) / 255.0;
		let sampleHist = max( depthClip, luminanceDiff ) < 0.1 && ! isNewSample;
		if ( sampleHist ) { lumaHist = textureSampleLevel( taauLumaHistory, smpLinearClamp, historyUV, 0.0 ); }
		let d0 = curLuma - lumaHist.x;
		var dmin = abs( d0 );
		if ( dmin >= 1.0 / 255.0 ) {
			for ( var i = 1; i < 4; i++ ) {
				let d1 = curLuma - lumaHist[ i ];
				if ( sign( d0 ) == sign( d1 ) ) { dmin = min( dmin, abs( d1 ) ); }
			}
			let boxSizeFactor = pow( sat( boxVec.x / 0.1 ), 6.0 );
			lumaInstability = select( 0.0, 1.0, dmin != abs( d0 ) ) * boxSizeFactor;
			lumaInstability = select( 0.0, 1.0, lumaInstability > 1.0 / 255.0 );
		}
		lumaInstability *= select( 0.0, 1.0, lumaHist.w != 0.0 ) * taau.instability;
		// Still pixels (not in FSR2): with the camera and the surface still, a clamp can only be the
		// jitter's doing (a sub-pixel plank gap that the 3x3 misses in this frame's samples), unless the
		// lighting changed. A real change (a shadow moving in) leaves the local luma away from all of
		// the last 4 frames'; the jitter brings it back to one of them. Such pixels keep their history.
		let dAll = min( min( abs( curLuma - lumaHist.x ), abs( curLuma - lumaHist.y ) ), min( abs( curLuma - lumaHist.z ), abs( curLuma - lumaHist.w ) ) );
		staticKeep = taau.staticKeep * select( 0.0, 1.0, hrVelocity < 0.05 && lumaHist.w != 0.0 && ! isWater ) * sat( 1.0 - ( dAll - 0.01 ) / 0.03 );
		lumaHist = vec4f( curLuma, lumaHist.xyz );
	}

	// ---- accumulation weight (FSR2 ComputeBaseAccumulationWeight)
	var accumulation = taau.maxAccumulation * select( 0.0, 1.0, isExistingSample ) * ( 1.0 - thisFrameReactive ) * ( 1.0 - depthClip );
	accumulation = min( accumulation, mix( accumulation, upsampledWeight * taau.motionAccumulation, max( select( 0.0, 1.0, inMotionLastFrame ), sat( hrVelocity * 10.0 ) ) ) );
	accumulation = min( accumulation, mix( accumulation, upsampledWeight, sat( hrVelocity / 20.0 ) ) );

	// Resampling blur (not in FSR2): even the Catmull-Rom loses fine detail when it samples between
	// texels, and in motion the history is resampled that way every frame (at 0.2 px ~80% of the
	// finest detail survives a resample). The blur the history has gathered (the variance its
	// resamples added, f (1 - f) per axis, decayed by the blend) caps the accumulation, so a blurred
	// history takes a larger share of the sharp new frame; a still camera resamples at texel centres.
	let hf = fract( historyUV * outSize - 0.5 );
	let hv = hf * ( 1.0 - hf );
	let blurAcc = blurPrev + hv.x + hv.y;
	let blurAlpha = min( blurAcc * taau.blurComp, select( 1.0, 0.15, isWater ) );
	accumulation = min( accumulation, upsampledWeight * ( 1.0 - blurAlpha ) / max( blurAlpha, 1e-3 ) );

	var outColor: vec3f;
	var alphaOut = 1.0;
	var dbgClamp = vec2f( 0.0 );
	if ( isNewSample ) {
		outColor = taauFromYCoCg( upsampled );
	} else {
		// rectify (FSR2 RectifyHistory): clamp to the variance box, but keep locked and oscillating
		// pixels' history; a clamp drops the accumulated weight
		// FSR2 widens the box while still by the upscale factor (1 at native: a 1 sigma box that clamped
		// the sub-pixel plank gaps out of the history, frame after frame); at least 3 sigma here
		let scaleInfluence = max( taau.boxStill, min( 20.0, pow( 1.0 / abs( downscale.x * downscale.y ), 3.0 ) ) );
		let boxScaleT = max( depthClip, sat( hrVelocity / 20.0 ) );
		let boxScale = mix( scaleInfluence, taau.boxMotion, boxScaleT );
		let boxMin = max( aabbMin, boxCenter - boxVec * boxScale );
		let boxMax = min( aabbMax, boxCenter + boxVec * boxScale );
		if ( any( boxMin > historyColor ) || any( historyColor > boxMax ) ) {
			let clamped = clamp( historyColor, boxMin, boxMax );
			// (not on the water: its glints move on their own and would leave trails)
			let contribution = select( sat( max( max( lumaInstability, lockContribution ), staticKeep ) ), 0.0, isWater );
			dbgClamp = vec2f( length( clamped - historyColor ) / max( boxVec.x * 2.0, 0.02 ), contribution );
			historyColor = mix( clamped, historyColor, contribution );
			accumulation = mix( min( accumulation, 0.1 ), accumulation, contribution );
		}
		// accumulate (FSR2 Accumulate), blending tone mapped colours
		let acc = max( TAAU_EPS, accumulation + upsampledWeight );
		let alpha = upsampledWeight / acc;
		alphaOut = alpha;
		let up = taauToYCoCg( taauTonemap( taauFromYCoCg( upsampled ) ) );
		let hi = taauToYCoCg( taauTonemap( taauFromYCoCg( historyColor ) ) );
		outColor = taauTonemapInverse( taauFromYCoCg( mix( hi, up, alpha ) ) );
	}

	// ---- lock lifetime (FSR2 FinalizeLockStatus)
	if ( ! taauInside( uv + velocity ) ) {
		lockStatus.x = 0.0;
	} else {
		lockStatus.x = max( 0.0, lockStatus.x - upsampledWeight / ( taau.jitterPhases * TAAU_AVG_LANCZOS_WEIGHT_PER_FRAME ) );
	}

	// ---- temporal reactive factor for the next frame (FSR2 ComputeTemporalReactiveFactor)
	var newReactive = min( 0.99, thisFrameReactive );
	newReactive = max( newReactive, mix( newReactive, 0.4, sat( hrVelocity ) ) );
	newReactive = max( newReactive * newReactive, depthClip * 0.1 );
	newReactive = select( newReactive, 1.0, isNewSample );
	if ( sat( hrVelocity * 10.0 ) >= 1.0 ) { newReactive = -max( TAAU_EPS, newReactive ); }

	var out: TaauOut;
	out.color = vec4f( max( outColor, vec3f( 0.0 ) ) / exposure, 1.0 );
	out.lock = vec4f( lockStatus, newReactive, select( blurAcc * ( 1.0 - alphaOut ), 0.0, isNewSample ) );
	out.lumaHistory = lumaHist;
DEBUG_OUTPUT
	return out;
}
`,r=[`rgba16float`,`rgba16float`,`rgba8unorm`],i=n.replace(`, DEBUG_FIELD`,``).replace(`DEBUG_OUTPUT
`,``);this._resolve=[0,1].map(e=>new Zi({label:`TAAU`,bindings:t(e),colorFormats:r,code:i})),this._buildDebug=()=>{let e=n.replace(`DEBUG_FIELD`,`@location( 3 ) debug: vec4f`).replace(`DEBUG_OUTPUT`,`
	// grey image, the chosen quantity over it (colours are divided by the exposure: the final pass
	// multiplies them back)
	let gray = vec3f( luminance( taauTonemap( outColor * exposure ) ) * 0.35 );
	let view = u32( taau.debugView );
	var v = gray;
	if ( view == 1u ) { v = gray + vec3f( 0.0, lockContribution, select( 0.0, 1.0, newLock ) ); }
	else if ( view == 2u ) { v = gray + vec3f( lumaInstability, 0.0, 0.0 ); }
	else if ( view == 3u ) { v = gray + vec3f( sat( dbgClamp.x ) * ( 1.0 - dbgClamp.y ), sat( dbgClamp.x ) * dbgClamp.y, 0.0 ); }
	else if ( view == 7u ) { v = gray + vec3f( staticKeep * 0.8, staticKeep * 0.8, 0.0 ); }
	else if ( view == 4u ) { v = vec3f( sat( alphaOut * 3.0 ) ); }
	else if ( view == 5u ) { v = gray + vec3f( sat( hrVelocity / 4.0 ), sat( hrVelocity / 16.0 ), 0.0 ); }
	else if ( view == 6u ) { v = gray + vec3f( 0.0, 0.0, sat( blurAlpha * 2.0 ) ); }
	out.debug = vec4f( v / max( exposure, 1e-4 ), 1.0 );`),i=[...r,`rgba16float`];this._resolveDebug=[0,1].map(n=>new Zi({label:`TAAU debug`,bindings:t(n),colorFormats:i,code:e})),this._debugTarget=new Jn(1,1,{colors:[`rgba16float`],label:`taauDebug`})}}render(){let e=Jr.fields,t=this.uniforms.fields;t.cameraNearFar.value.set(e.near.value,e.far.value),this._hasPrevInvVP||t.prevInvViewProj.value.copy(e.invViewProj.value),this._hasPrevInvVP=!0;let n=this.depthTexture;(this._prevDepth.width!==n.width||this._prevDepth.height!==n.height)&&(this._prevDepth.resize(n.width,n.height),this._needsRestart=!0),t.reset.value=+!!this._needsRestart,this._needsRestart=!1;let r=1-this._cur;if(this.debugView>0){this._resolveDebug||this._buildDebug();let e=this.history[r];this._debugTarget.setSize(e.textures[0].width,e.textures[0].height),t.debugView.value=this.debugView,this._resolveDebug[this._cur].render({colorViews:[...e.textures,this._debugTarget.texture],clear:Cl})}else this._resolve[this._cur].render({colorViews:this.history[r].textures,clear:Cl});this._cur=r;let i=this.depthTexture;P.getEncoder().copyTextureToTexture({texture:i.getGPU()},{texture:this._prevDepth.getGPU()},{width:i.width,height:i.height})}endFrame(){this._nextPrev=this._nextPrev||new j,this._nextPrev.copy(Jr.fields.invViewProj.value)}advance(){this._nextPrev&&this.uniforms.fields.prevInvViewProj.value.copy(this._nextPrev)}},El=class{constructor(){this.uniforms=new tr(`LensParams`,{wet:[`f32`,0],age:[`f32`,100],seed:[`f32`,0],aspect:[`f32`,16/9]},{label:`lens`});let e=this.uniforms.fields;this.wet=e.wet,this.age=e.age,this.seed=e.seed,this.aspect=e.aspect,this.duration=9,this._wasUnder=!1,this.module=new ar({name:`lens`,uniforms:this.uniforms,uniformName:`lensParams`,code:Dl})}update(e,t){t?this.wet.value=0:(this._wasUnder&&(this.wet.value=1,this.age.value=0,this.seed.value=Math.random()*97),this.age.value+=e,this.wet.value=Math.max(0,this.wet.value-e/this.duration)),this._wasUnder=t}build(){return this.module}},Dl=`
// integer hash (pcg2d) of the float bits: no transcendentals (18 cells x 2 hashes per pixel)
fn lensHash2( p: vec2f ) -> vec2f {
	var v = bitcast<vec2u>( p ) * 1664525u + 1013904223u;
	v.x += v.y * 1664525u; v.y += v.x * 1664525u;
	v = v ^ ( v >> vec2u( 16u ) );
	v.x += v.y * 1664525u; v.y += v.x * 1664525u;
	v = v ^ ( v >> vec2u( 16u ) );
	return vec2f( v >> vec2u( 8u ) ) / 16777216.0;
}

struct LensAcc { n2: vec2f, cover: f32, trail: f32 };

// one layer of droplets (clinging, or sliding: heavy drops that start sliding after a delay)
fn lensLayer( p: vec2f, cell: f32, rMin: f32, rMax: f32, density: f32, slide: bool, acc: ptr<function, LensAcc> ) {
	let wet = lensParams.wet; let age = lensParams.age; let seed = lensParams.seed;
	let c0 = floor( p / cell );
	for ( var j = -1; j <= 1; j++ ) {
		for ( var i = -1; i <= 1; i++ ) {
			let c = c0 + vec2f( f32( i ), f32( j ) );
			let h = lensHash2( c + seed );
			// no drop in this cell: it adds nothing (skip the outline math, most cells are empty)
			if ( h.x >= density ) { continue; }
			let h2 = lensHash2( c + seed + 17.3 );
			var center = ( c + ( vec2f( 0.2 ) + h2 * 0.6 ) ) * cell;
			// evaporation shrinks drops; big ones last longer
			let life = clamp( wet * 1.6 - h2.y * 0.6, 0.0, 1.0 );
			let r = mix( rMin, rMax, h.y * h.y ) * sqrt( life );
			if ( slide ) {
				// heavy drops start sliding after a delay and accelerate
				let t0 = h2.x * 3.0 + 0.4;
				let s = max( age - t0, 0.0 );
				let dy = s * s * ( r * 3.5 );
				center.y += dy;
				// wet streak above a sliding drop
				let dxT = abs( p.x - center.x );
				let above = center.y - p.y;
				let tr = smoothstep( r * 0.45, 0.0, dxT ) * smoothstep( 0.0, 0.01, above ) * smoothstep( dy + 0.01, 0.0, above );
				( *acc ).trail = max( ( *acc ).trail, tr * life );
			}
			// irregular outline: a few lobes, sliding drops stretched vertically
			let d = ( p - center ) * vec2f( 1.0, select( 1.0, 0.8, slide ) );
			// outside the largest outline (wobble <= 1.18): no coverage, skip the lobes
			let rB = max( r * 1.18, 1e-4 );
			if ( dot( d, d ) >= rB * rB ) { continue; }
			let ang = atan2( d.y, d.x );
			let wobble = 1.0 + sin( ang * 3.0 + h.x * 40.0 ) * 0.12 + sin( ang * 5.0 + h2.y * 30.0 ) * 0.06;
			let q = d / max( r * wobble, 1e-4 );
			let rq = dot( q, q );
			let a = smoothstep( 1.0, 0.7, rq );
			if ( a > ( *acc ).cover ) {
				( *acc ).n2 = q;
				( *acc ).cover = a;
			}
		}
	}
}

fn lensDroplets( uv: vec2f ) -> vec3f {
	var col = lensSharp( uv );
	let wet = lensParams.wet;
	if ( wet > 0.001 ) {
		let aspect = lensParams.aspect;
		let p = vec2f( uv.x * aspect, uv.y ); // y grows downward on screen

		// ---- droplets (two layers: clinging small drops, sliding large drops)
		var acc: LensAcc;
		acc.n2 = vec2f( 0.0 ); // droplet normal (xy) of the drop covering this pixel
		acc.cover = 0.0; // soft coverage (drops are out of focus)
		acc.trail = 0.0;
		lensLayer( p, 0.05, 0.003, 0.011, wet * 0.5, false, &acc );
		lensLayer( p, 0.13, 0.01, 0.026, wet * 0.22, true, &acc );

		if ( acc.cover > 0.001 ) {
			let n2 = acc.n2;
			let r2 = min( dot( n2, n2 ), 1.0 );
			let nz = sqrt( max( 1.0 - r2, 0.0 ) );
			// a drop is a strong fisheye lens: the image inside is inverted and blurred
			let off = n2 * -0.05 * ( 1.0 - nz * 0.5 );
			let inside = lensBlurred( uv + vec2f( off.x / aspect, off.y ) );
			let edge = smoothstep( 0.45, 1.0, r2 );
			let highlight = smoothstep( 0.3, 0.0, length( n2 - vec2f( -0.3, -0.4 ) ) ) * 0.35;
			let dropCol = inside * mix( 1.04, 0.7, edge ) + inside * highlight;
			col = mix( col, dropCol, acc.cover );
		}

		// wet trails: slight blur and darkening
		col = mix( col, lensBlurred( uv ) * 0.9, acc.trail * 0.6 );
	}
	return col;
}
`,Ol=7,kl=.3,Al=[{a:.72,r:.018,tint:[1,.85,.6],k:.55},{a:.44,r:.045,tint:[.55,.9,1],k:.35},{a:.16,r:.022,tint:[.8,1,.7],k:.45},{a:-.18,r:.07,tint:[.6,.75,1],k:.22},{a:-.42,r:.03,tint:[1,.7,.9],k:.4},{a:-.75,r:.11,tint:[.7,1,.85],k:.14},{a:-1.15,r:.05,tint:[1,.8,.55],k:.28}],jl=24,Ml=e=>{let t=String(e);return t.includes(`.`)||t.includes(`e`)?t:t+`.0`},Nl=class{constructor({depthTexture:e,clouds:t=null,sunDir:n}){this.sunDir=n,this.uniforms=new tr(`FlareParams`,{sunDir:[`vec3f`,new k(0,1,0)],strength:[`f32`,1],sunUV:[`vec2f`,new E(.5,.5)],inView:[`f32`,0],aboveWater:[`f32`,1],aspect:[`f32`,16/9],discPx:[`f32`,6],dt:[`f32`,1/60]},{label:`flare`});let r=this.uniforms.fields;this.strength=r.strength,this.sunUV=r.sunUV,this.inView=r.inView,this.aboveWater=r.aboveWater,this.aspect=r.aspect,this.discPx=r.discPx,this.dt=r.dt,this.visibility=new Xn({label:`flareVisibility`,count:1,type:`f32`,data:new Float32Array([0])}),this.depthTexture=e,this.clouds=t;let i=``;for(let e=0;e<jl;e++){let t=Math.sqrt((e+.5)/jl),n=e*2.39996323;i+=`\tsky += flareSkyTap( c + vec2f( ${Ml(Math.cos(n)*t)}, ${Ml(Math.sin(n)*t)} ) * flareParams.discPx, size );\n`}let a=!!(t&&t.module);this.kernel=new Li({label:`Lens Flare Visibility`,modules:[Pr,a?t.module:null].filter(Boolean),bindings:{flareParams:{uniform:this.uniforms},flareDepth:{texture:()=>this.depthTexture},flareVisRW:{storage:this.visibility,access:`read_write`}},workgroupSize:[1,1,1],code:`
fn flareSkyTap( p: vec2f, size: vec2i ) -> f32 {
	let q = clamp( vec2i( p ), vec2i( 0 ), size - 1 );
	// reversed depth: the sky is at 0
	return select( 0.0, 1.0, textureLoad( flareDepth, q, 0 ) < 1e-7 );
}
@compute @workgroup_size( 1 )
fn main() {
	let size = vec2i( textureDimensions( flareDepth ) );
	let c = flareParams.sunUV * vec2f( size );
	var sky = 0.0;
${i}
	let cloudT = ${a?`cloudsSunTransmittance( cloudsSampleView( flareParams.sunDir ).a )`:`1.0`};
	let up = smoothstep( -0.02, 0.04, flareParams.sunDir.y );
	let tgt = sky / ${Ml(jl)} * cloudT * up * flareParams.inView * flareParams.aboveWater;
	let v = flareVisRW[ 0 ];
	flareVisRW[ 0 ] = mix( v, tgt, 1.0 - exp( flareParams.dt * -14.0 ) );
}
`});let o=``;for(let e of Al)o+=`
	{
		let pd = flarePolyDist( p - s * ${Ml(e.a)} );
		let body = vec3f( smoothstep( ${Ml(e.r*.975)}, ${Ml(e.r*.975*.9)}, pd ), smoothstep( ${Ml(e.r)}, ${Ml(e.r*.9)}, pd ), smoothstep( ${Ml(e.r*1.025)}, ${Ml(e.r*1.025*.9)}, pd ) );
		let rim = smoothstep( ${Ml(e.r*.55)}, ${Ml(e.r)}, pd ) * 0.7 + 0.3;
		// smaller ghosts concentrate the same reflected energy: brighter
		ghosts += body * rim * vec3f( ${e.tint.map(Ml).join(`, `)} ) * ${Ml(e.k*.0028/(e.r*e.r))};
	}`;this.module=new ar({name:`flare`,deps:[Pr],uniforms:this.uniforms,uniformName:`flareParams`,bindings:{flareVis:{storage:this.visibility,access:`read`}},code:`
const FLARE_SEG: f32 = ${Ml(2*Math.PI/Ol)};

// aperture polygon: distance scaled so the polygon edge sits at the given radius
fn flarePolyDist( d: vec2f ) -> f32 {
	let a = atan2( d.y, d.x ) + ${Ml(kl)};
	return length( d ) * cos( floor( a / FLARE_SEG + 0.5 ) * FLARE_SEG - a );
}

// HDR flare light for this screen position (added before exposure / tone mapping)
fn flareLight( uv: vec2f ) -> vec3f {
	let asp = vec2f( flareParams.aspect, 1.0 );
	let p = ( uv - 0.5 ) * asp * vec2f( 1.0, -1.0 );
	let s = ( flareParams.sunUV - 0.5 ) * asp * vec2f( 1.0, -1.0 );
	let vis = flareVis[ 0 ];
	// light arriving from the sun disc (the key light colour follows the atmosphere's
	// transmittance; at night the moon is the key light and flares only faintly)
	let light = frame.sunColor * vis * flareParams.strength * 0.02;
	if ( vis <= 0.0 ) { return vec3f( 0.0 ); }

	var ghosts = vec3f( 0.0 );
${o}

	// fade the ghosts as the sun nears the centre (they collapse onto it and vanish)
	let offAxis = smoothstep( 0.02, 0.2, length( s ) );

	// halo: dispersive ring about the image centre
	let rc = length( p );
	let halo = vec3f( smoothstep( 0.03, 0.0, abs( rc - 0.43 ) ), smoothstep( 0.03, 0.0, abs( rc - 0.445 ) ), smoothstep( 0.03, 0.0, abs( rc - 0.46 ) ) ) * smoothstep( 0.25, 0.8, length( s ) ) * 0.12;

	// starburst and veiling glare around the sun (distances in image heights)
	let q = p - s;
	let rq = max( length( q ), 1e-4 );
	let aq = atan2( q.y, q.x ) + ${Ml(kl)};
	let px = 1.0 / max( frame.outputResolution.y, 1.0 );
	// the nearest spike (two per blade) and this pixel's distance from its line
	let seg = ${Ml(Math.PI/Ol)};
	let k = floor( aq / seg + 0.5 );
	let perp = abs( sin( aq - k * seg ) ) * rq;
	let ki = k - ${Ml(14)} * floor( k / ${Ml(14)} ); // same spike across the atan2 seam
	let h1 = fract( sin( ki * 12.9898 + 4.1 ) * 43758.5453 );
	let h2 = fract( sin( ki * 78.233 + 1.7 ) * 43758.5453 );
	// thin at the disc, a little softer outward (same energy across the line: dimmer as it widens)
	let width = px * 0.8 + rq * 0.003;
	let line = exp( - ( perp * perp ) / ( width * width ) ) * ( px * 0.8 / width );
	let len = 0.05 + 0.08 * h1;
	let lenC = vec3f( len * 1.12, len, len * 0.88 );
	let taper = exp( - rq / lenC - ( rq * rq ) / ( lenC * lenC * 4.0 ) );
	let spikes = line * taper * ( 0.45 + 0.55 * h2 ) * 1.4;
	// fine streaks around the disc: smooth angular noise, short
	let t = ( aq * ${Ml(1/(2*Math.PI))} + 0.5 ) * 48.0;
	let ti = floor( t );
	let hA = fract( sin( ( ti - 48.0 * floor( ti / 48.0 ) ) * 91.345 ) * 43758.5453 );
	let hB = fract( sin( ( ti + 1.0 - 48.0 * floor( ( ti + 1.0 ) / 48.0 ) ) * 91.345 ) * 43758.5453 );
	let n = mix( hA, hB, smoothstep( 0.0, 1.0, t - ti ) );
	let fine = pow( n, 5.0 ) * exp( - rq / 0.03 ) * 0.3;
	let glow = exp( rq * -5.0 ) * 0.05 + exp( rq * -40.0 ) * 0.4;
	let burst = spikes + vec3f( fine + glow );

	return light * ( ghosts * offAxis + halo + burst );
}
`})}update(e,t,{aboveWater:n=!0}={}){let r=this.uniforms.fields.sunDir.value.copy(this.sunDir.value||this.sunDir);e.updateMatrixWorld();let i=Pl.copy(e.position).addScaledVector(r,1e3).project(e),a=Fl.set(0,0,-1).applyQuaternion(e.quaternion).dot(r)>.05;this.sunUV.value.set(i.x*.5+.5,.5-i.y*.5);let o=Math.max(Math.abs(i.x),Math.abs(i.y));this.inView.value=a?T.clamp((1-o)/.1,0,1):0,this.aboveWater.value=+!!n,this.aspect.value=e.aspect,this.dt.value=Math.min(t,.1);let s=this._depthH||1080;this.discPx.value=Math.max(1.5,.004625/Math.tan(T.degToRad(e.fov)*.5)*s*.5)}setDepthHeight(e){this._depthH=e}},Pl=new k,Fl=new k,Il=20,Ll=10,Rl=400,zl=224,Bl=`
const MB_TILE: f32 = ${Il}.0;
const MB_MAX_TILES_X: i32 = ${Rl};

// uv motion (current - previous) of the pixel at uv with reversed-Z depth d (sky = 0): sky pixels
// reproject their far-plane points with last frame's unjittered camera
fn mbUvVelocity( vel: vec4f, uv: vec2f, d: f32 ) -> vec2f {
	let ndc = ( uv * 2.0 - 1.0 ) * vec2f( 1.0, -1.0 );
	let prev = mbParams.skyReproj * vec4f( ndc, 0.0, 1.0 );
	return select( ( ndc - prev.xy / prev.w ) * vec2f( 0.5, -0.5 ), vel.xy, d > 1e-7 );
}

// uv velocity -> half streak vector in output pixels (shutter applied, capped at one tile)
fn mbToPx( vel: vec2f ) -> vec2f {
	let v = vel * mbParams.outSize * ( mbParams.shutter * 0.5 );
	let l = length( v );
	return v * min( 1.0, MB_TILE / max( l, 1e-6 ) );
}
`,Vl=class{constructor({velocityTexture:e,depthTexture:t,color:n}){this.uniforms=new tr(`MotionBlurParams`,{skyReproj:[`mat4x4f`,new j],outSize:[`vec2f`,new E(1,1)],tileCount:[`vec2f`,new E(1,1)],shutter:[`f32`,.5],frameIndex:[`f32`,0]},{label:`motionBlur`});let r=this.uniforms.fields;this.shutter=r.shutter,this.outSize=r.outSize,this.tileCount=r.tileCount,this.frameIndex=r.frameIndex,this.skyReproj=r.skyReproj,this._vp=new j,this._prevVP=new j,this._hasPrev=!1,this.color=n,this.velocityTexture=e,this.depthTexture=t,this.tileMax=new Xn({label:`mbTileMax`,count:Rl*zl,type:`vec4f`}),this.neighborMax=new Xn({label:`mbNeighborMax`,count:Rl*zl,type:`vec4f`}),this._frame=0,this._buildKernels();let i=()=>typeof this.color==`function`?this.color():this.color;this.module=new ar({name:`motionBlur`,deps:[Pr],uniforms:this.uniforms,uniformName:`mbParams`,bindings:{mbVelocity:{texture:()=>this.velocityTexture},mbDepth:{texture:()=>this.depthTexture},mbColor:{texture:i},mbNeighbor:{storage:this.neighborMax,access:`read`}},code:Bl+`
fn mbTexel( uv: vec2f, inSize: vec2f ) -> vec2i { return clamp( vec2i( uv * inSize ), vec2i( 0 ), vec2i( inSize ) - 1 ); }
fn mbSample( uv: vec2f ) -> vec3f { return textureSampleLevel( mbColor, smpLinearClamp, uv, 0.0 ).rgb; }

// Motion-blurred colour at uv. sharpColor = the (sharpened) unblurred colour at uv, returned
// unchanged where nothing moves; the blur itself reads the unsharpened resolved image, so
// sharpening never acts on blurred pixels.
fn mbApply( sharpColor: vec3f, uvIn: vec2f ) -> vec3f {
	var out = sharpColor;
	if ( mbParams.shutter > 0.0 ) {
		let pix = uvIn * mbParams.outSize;
		let tile = clamp( vec2i( floor( pix / MB_TILE ) ), vec2i( 0 ), vec2i( mbParams.tileCount ) - 1 );
		let nm = mbNeighbor[ tile.y * MB_MAX_TILES_X + tile.x ];
		let nmLen = nm.z;
		if ( nmLen >= 0.5 ) {
			let inSize = vec2f( textureDimensions( mbVelocity ) );
			let cX = mbTexel( uvIn, inSize );
			let dX = textureLoad( mbDepth, cX, 0 );
			let vX = mbToPx( mbUvVelocity( textureLoad( mbVelocity, cX, 0 ), uvIn, dX ) );
			let lenX = length( vX );
			// interleaved gradient noise, shifted every frame
			let pn = floor( pix ) + mbParams.frameIndex * 5.588238;
			let jitter = fract( fract( dot( pn, vec2f( 0.06711056, 0.00583715 ) ) ) * 52.9829189 ) - 0.5;
			// sample pairs: ~3 px apart along the streak, 2..6 pairs
			let pairs = i32( clamp( ceil( nmLen / 3.0 ), 2.0, 6.0 ) );
			let invSize = 1.0 / mbParams.outSize;
			var acc = vec3f( 0.0 );
			let fade = sat( nmLen - 0.5 ); // continuous with the early-out below 0.5 px

			if ( nm.w > nmLen * 0.75 ) {
				// fast path: all streaks in the neighbourhood alike (camera rotation, distant scenery):
				// a plain directional average along the pixel's own motion
				for ( var i = 0; i < pairs; i++ ) {
					let tt = ( f32( i ) + 0.5 + jitter ) / f32( pairs );
					let o = vX * tt * invSize;
					acc += mbSample( uvIn + o );
					acc += mbSample( uvIn - o );
				}
				out = mix( sharpColor, acc / ( f32( pairs ) * 2.0 ), fade );
			} else {
				// full reconstruction: soft depth classification of each sample against the centre
				var wSum = 0.0;
				let dirX = select( nm.xy, vX, lenX > 0.5 );
				for ( var i = 0; i < pairs; i++ ) {
					let tt = ( f32( i ) + 0.5 + jitter ) / f32( pairs );
					// alternate between the neighbourhood's dominant direction and the pixel's own (Jimenez 2014)
					let dir = select( nm.xy, dirX, ( i & 1 ) == 1 );
					let off = dir * tt;
					let offLen = length( off );
					for ( var k = 0; k < 2; k++ ) {
						let sgn = select( -1.0, 1.0, k == 0 );
						let uvY = uvIn + off * invSize * sgn;
						let tY = mbTexel( uvY, inSize );
						let dY = textureLoad( mbDepth, tY, 0 );
						let lenY = length( mbToPx( mbUvVelocity( textureLoad( mbVelocity, tY, 0 ), uvY, dY ) ) );
						// reversed-Z depth ~ 1/distance: q > 0 when the sample is farther than the centre
						let q = ( dX - dY ) / max( max( dX, dY ), 1e-12 );
						let behind = sat( q * 40.0 + 0.5 );
						// a sample behind the centre shows through the centre's own streak; one in front
						// covers the centre when its streak reaches it (1 px soft cylinders)
						let spreadX = sat( lenX - max( offLen - 1.0, 0.0 ) );
						let spreadY = sat( lenY - max( offLen - 1.0, 0.0 ) );
						let w = behind * spreadX + ( 1.0 - behind ) * spreadY;
						acc += mbSample( uvY ) * w;
						wSum += w;
					}
				}
				// whatever the samples don't cover is this pixel's own (sharpened) colour
				let n = f32( pairs ) * 2.0;
				let res = acc / n + sharpColor * max( 1.0 - wSum / n, 0.0 );
				out = mix( sharpColor, res, fade );
			}
		}
	}
	return out;
}
`})}_buildKernels(){let e=``;for(let t=64;t>0;t>>=1)e+=`
	if ( t < ${t}u && t + ${t}u < 100u ) {
		let a = mbShared[ t ];
		let b = mbShared[ t + ${t}u ];
		let m = select( a, b, b.z > a.z );
		mbShared[ t ] = vec4f( m.xyz, min( a.w, b.w ) );
	}
	workgroupBarrier();`;let t={mbParams:{uniform:this.uniforms}};this.tileKernel=new Li({label:`Motion Blur Tiles`,modules:[Pr],bindings:{...t,mbVelocity:{texture:()=>this.velocityTexture},mbDepth:{texture:()=>this.depthTexture},mbTileMaxRW:{storage:this.tileMax,access:`read_write`}},workgroupSize:[Ll,Ll,1],code:Bl+`
var<workgroup> mbShared: array<vec4f, 100>;
@compute @workgroup_size( WG_X, WG_Y, 1 )
fn main( @builtin( local_invocation_id ) lid: vec3u, @builtin( workgroup_id ) wid: vec3u ) {
	let t = lid.y * ${Ll}u + lid.x;
	let inSize = vec2i( textureDimensions( mbVelocity ) );
	var best = vec2f( 0.0 ); var bestL = 0.0; var minL = 1e8;
	for ( var k = 0; k < 4; k++ ) {
		let o = vec2u( u32( k & 1 ), u32( k >> 1u ) );
		let p = vec2f( wid.xy * ${Il}u + lid.xy * 2u + o ) + 0.5;
		let q = min( vec2i( p / mbParams.outSize * vec2f( inSize ) ), inSize - 1 );
		let v = mbToPx( mbUvVelocity( textureLoad( mbVelocity, q, 0 ), p / mbParams.outSize, textureLoad( mbDepth, q, 0 ) ) );
		let l = dot( v, v );
		if ( l > bestL ) {
			bestL = l;
			best = v;
		}
		minL = min( minL, l );
	}
	mbShared[ t ] = vec4f( best, bestL, minL );
	workgroupBarrier();
${e}
	if ( t == 0u ) {
		let r = mbShared[ 0 ];
		let idx = i32( wid.y ) * MB_MAX_TILES_X + i32( wid.x );
		// xy = longest half streak (px), z = its length, w = shortest length in the tile
		mbTileMaxRW[ idx ] = vec4f( r.xy, sqrt( r.z ), sqrt( r.w ) );
	}
}
`});let n=``;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let r=`m.z > best.z`;if(t!==0&&e!==0){let n=[-t*Math.SQRT1_2,-e*Math.SQRT1_2];r+=` && abs( dot( m.xy, vec2f( ${n[0]}, ${n[1]} ) ) ) > m.z * 0.7`}n+=`
		{
			let x = clamp( tx + ${t}, 0, nx - 1 ); let y = clamp( ty + ${e}, 0, ny - 1 );
			let m = mbTileMaxR[ y * MB_MAX_TILES_X + x ];
			if ( ${r} ) { best = m; }
			minL = min( minL, m.w );
		}`}this.neighborKernel=new Li({label:`Motion Blur Neighbourhood`,modules:[Pr],bindings:{...t,mbTileMaxR:{storage:this.tileMax,access:`read`},mbNeighborRW:{storage:this.neighborMax,access:`read_write`}},workgroupSize:[8,8,1],code:`
const MB_MAX_TILES_X: i32 = ${Rl};
@compute @workgroup_size( WG_X, WG_Y, 1 )
fn main( @builtin( global_invocation_id ) gid: vec3u ) {
	let tx = i32( gid.x ); let ty = i32( gid.y );
	let nx = i32( mbParams.tileCount.x ); let ny = i32( mbParams.tileCount.y );
	if ( tx < nx && ty < ny ) {
		var best = vec4f( 0.0 ); var minL = 1e8;
${n}
		// xy = dominant half streak (px), z = its length, w = shortest streak in the neighbourhood
		mbNeighborRW[ ty * MB_MAX_TILES_X + tx ] = vec4f( best.xyz, minL );
	}
}
`})}updateCamera(e){e.updateMatrixWorld(),e.matrixWorldInverse&&e.matrixWorldInverse.copy(e.matrixWorld).invert(),this._vp.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._hasPrev||this._prevVP.copy(this._vp),this._hasPrev=!0,this.skyReproj.value.copy(this._vp).invert().premultiply(this._prevVP),this._prevVP.copy(this._vp)}compute(e,t){if(this.shutter.value<=0)return;let n=Math.min(Rl,Math.ceil(e/Il)),r=Math.min(zl,Math.ceil(t/Il));this.outSize.value.set(e,t),this.tileCount.value.set(n,r),this._frame=(this._frame+1)%64,this.frameIndex.value=this._frame,this.tileKernel.dispatch([n,r,1]),this.neighborKernel.dispatch([Math.ceil(n/8),Math.ceil(r/8),1])}},Hl=[0,0,0,0],Ul=`
fn RRTAndODTFit( v: vec3f ) -> vec3f {
	let a = v * ( v + 0.0245786 ) - 0.000090537;
	let b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
fn acesFilmicToneMapping( colorIn: vec3f, exposure: f32 ) -> vec3f {
	let ACESInputMat = transpose( mat3x3f(
		0.59719, 0.35458, 0.04823,
		0.07600, 0.90834, 0.01566,
		0.02840, 0.13383, 0.83777 ) );
	let ACESOutputMat = transpose( mat3x3f(
		1.60475, -0.53108, -0.07367,
		-0.10208, 1.10813, -0.00605,
		-0.00327, -0.07276, 1.07602 ) );
	var color = colorIn * exposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return clamp( color, vec3f( 0.0 ), vec3f( 1.0 ) );
}
`,Wl=class{constructor(e,{sceneRenderer:t,camera:n,underwater:r,clouds:i=null,sunDir:a=null,haze:o=null}){this.renderer=e,this.camera=n,this.sceneRenderer=t,this.underwater=r,this.scale=1,this.outputTexture=null,this.outputSize=null,this.outputFormat=P.context?P.format:`rgba8unorm`,this.uniforms=new tr(`PostParams`,{aoStrength:[`f32`,1],bloom:[`f32`,.05],vignette:[`f32`,.28],saturation:[`f32`,1.06],contrast:[`f32`,1.04],warmth:[`f32`,.02],grain:[`f32`,.012],sharpen:[`f32`,.45]},{label:`post`}),this.params=this.uniforms.fields,this.aeUniforms=new tr(`AutoExposureParams`,{enabled:[`f32`,1],refLum:[`f32`,.25],min:[`f32`,.6],max:[`f32`,6],up:[`f32`,1.6],down:[`f32`,1.1]},{label:`autoExposure`}),this.autoExposure={...this.aeUniforms.fields,ref:this.aeUniforms.fields.refLum},this.exposure=new Xn({label:`autoExposure`,count:1,type:`f32`,data:new Float32Array([1])});let s=t.sceneRT,c=t.opaqueCopy;this.sceneColor=s.texture,this.opaqueDepth=c.depthTexture,this.finalDepth=s.depthTexture,this.aoDepth=new Jn(1,1,{colors:[`r16float`],label:`aoDepth`}),this._aoDepthPass=new Zi({label:`AO depth`,colorFormats:[`r16float`],bindings:{aoFullDepth:{texture:()=>this.opaqueDepth},aoFinalDepth:{texture:()=>this.finalDepth}},code:`
// negative where the water covers the opaque surface: its AO is never shown (the beauty pass skips
// covered pixels), so GTAO leaves those texels alone; everything else reads the magnitude
fn fragment( in: FSIn ) -> vec4f {
	let s = vec2i( textureDimensions( aoFullDepth ) );
	let p = min( vec2i( in.pos.xy ) * 2, s - 1 );
	let d = textureLoad( aoFullDepth, p, 0 );
	let covered = textureLoad( aoFinalDepth, p, 0 ) > d + 1e-7;
	return vec4f( select( d, - d, covered ), 0.0, 0.0, 1.0 );
}
`}),this.aoPass=new _l(this.aoDepth.texture,n,{samples:12,depthIsColor:!0}),this.aoPass.resolutionScale=.5,this.aoPass.radius.value=2.2,this.aoPass.thickness.value=2,this.aoPass.distanceExponent.value=1.4,this.aoPass.scale.value=1.6,this.aoPass.samples.value=12,this.aoPass.useTemporalFiltering=!0,this.aoBlurX=new Jn(1,1,{colors:[`r16float`],label:`aoBlurX`}),this.aoBlurY=new Jn(1,1,{colors:[`r16float`],label:`aoBlurY`});let l=(e,t,n)=>{let r=``;for(let e=-2;e<=2;e++)r+=`
	{
		let uvK = in.uv + vec2f( ${t*e}.0, ${n*e}.0 ) / size;
		let rel = abs( postDepthOpaque( uvK ) - dC ) / max( dC, 1e-7 );
		let w = 1.0 / pow2( rel * 40.0 + 1.0 );
		sum += textureSampleLevel( aoSrc, smpLinearClamp, uvK, 0.0 ).r * w;
		wSum += w;
	}`;return new Zi({label:`AO blur `+(t?`x`:`y`),colorFormats:[`r16float`],bindings:{aoSrc:{texture:e},postAODepth:{texture:()=>this.aoDepth.texture}},code:`
fn postDepthOpaque( uv: vec2f ) -> f32 {
	let s = vec2i( textureDimensions( postAODepth ) );
	return abs( textureLoad( postAODepth, clamp( vec2i( floor( uv * vec2f( s ) ) ), vec2i( 0 ), s - 1 ), 0 ).r );
}
fn fragment( in: FSIn ) -> vec4f {
	let size = vec2f( textureDimensions( aoSrc ) );
	let dC = postDepthOpaque( in.uv );
	var sum = 0.0; var wSum = 0.0;
${r}
	return vec4f( sum / wSum, 0.0, 0.0, 1.0 );
}
`})};this._aoBlurXPass=l(()=>this.aoPass.texture,1,0),this._aoBlurYPass=l(()=>this.aoBlurX.texture,0,1),this.medium=new Jn(1,1,{colors:[`r8unorm`],label:`medium`}),r.mediumTexture=this.medium.texture,this.haze=o,o&&(o.mediumTexture=this.medium.texture),this.beauty=new Jn(1,1,{colors:[`rgba16float`],label:`beauty`}),this.smaaIn=new Jn(1,1,{colors:[`rgba16float`],label:`smaaBeforeTAA`}),this.taau=new Tl(()=>this.aaMode===`smaataa`?this.smaaIn.texture:this.beauty.texture,this.finalDepth,t.velocityTexture,n,t.waterMaskTexture,this.exposure),this.aaMode=`taa`,this.aa=new Sl({src:()=>this.beauty.texture,exposure:this.exposure}),this.motionBlur=new Vl({velocityTexture:t.velocityTexture,depthTexture:s.depthTexture,color:()=>this.taau.output}),this.flare=a?new Nl({depthTexture:s.depthTexture,clouds:i,sunDir:a}):null,this.lens=new El,this._outW=0,this._outH=0,this._inW=0,this._inH=0,this._prevVP=new j,this._prevCamPos=new k,this._hasPrev=!1,this._size=new E,this._built=!1,this.profiler=null}_build(){this._built=!0;let e=this.underwater,t=this.haze;if(this._mediumPass=new Zi({label:`medium`,colorFormats:[`r8unorm`],modules:[e.module],code:`fn fragment( in: FSIn ) -> vec4f { return vec4f( underwaterMedium( in.uv ), 0.0, 0.0, 1.0 ); }`}),this._beautyPass=new Zi({label:`beauty (AO + haze + underwater)`,colorFormats:[`rgba16float`],modules:[e.compositeModule,t?t.compositeModule:null].filter(Boolean),defines:t?t._defines():{},bindings:{post:{uniform:this.uniforms},postScene:{texture:()=>this.sceneColor},postOpaqueDepth:{texture:()=>this.opaqueDepth},postFinalDepth:{texture:()=>this.finalDepth},postAO:{texture:()=>this.aoBlurY.texture},postAODepth:{texture:()=>this.aoDepth.texture}},code:`
fn postDepthLoad( uv: vec2f, which: i32 ) -> f32 {
	if ( which == 0 ) {
		let s = vec2i( textureDimensions( postOpaqueDepth ) );
		return textureLoad( postOpaqueDepth, clamp( vec2i( floor( uv * vec2f( s ) ) ), vec2i( 0 ), s - 1 ), 0 );
	}
	let s = vec2i( textureDimensions( postFinalDepth ) );
	return textureLoad( postFinalDepth, clamp( vec2i( floor( uv * vec2f( s ) ) ), vec2i( 0 ), s - 1 ), 0 );
}

fn postColorAO( uv: vec2f ) -> vec3f {
	let c = textureSampleLevel( postScene, smpLinearClamp, uv, 0.0 ).rgb;
	let dO = postDepthLoad( uv, 0 );
	let dF = postDepthLoad( uv, 1 );
	// reversed depth: sky = 0; water in front of the opaque surface has a larger depth value
	let isSky = dO < 1e-7;
	let covered = dF > dO + 1e-7;
	// no AO there (k = 0 below): skip the upsample
	if ( isSky || covered ) { return c; }
	// depth-aware upsample of the half-res AO: the 4 nearest AO texels, weighted by how close
	// their depth is to this pixel's (no dark halos bleeding across depth edges)
	// (the AO texels' depths: the half resolution copy the AO was computed from)
	let aoSizeI = vec2i( textureDimensions( postAO ) );
	let pa = uv * vec2f( aoSizeI ) - 0.5;
	let i0 = floor( pa );
	let fr = pa - i0;
	var aSum = 0.0; var wSum = 1e-4;
	for ( var k = 0; k < 4; k++ ) {
		let o = vec2i( k & 1, k >> 1u );
		let pT = clamp( vec2i( i0 ) + o, vec2i( 0 ), aoSizeI - 1 );
		let dT = abs( textureLoad( postAODepth, pT, 0 ).r );
		let wBil = select( 1.0 - fr.x, fr.x, o.x == 1 ) * select( 1.0 - fr.y, fr.y, o.y == 1 );
		// reversed-Z depth ~ near / z, so the relative depth difference ~ |dT - dO| / dO
		let rel = abs( dT - dO ) / max( dO, 1e-7 );
		let wDepth = 1.0 / pow2( rel * 40.0 + 1.0 );
		let wt = wBil * wDepth + 1e-5;
		aSum += textureLoad( postAO, pT, 0 ).r * wt;
		wSum += wt;
	}
	let a = aSum / wSum;
	// multi-bounce approximation (Jimenez 2016) for a typical outdoor albedo of ~0.35
	let aMB = max( a, ( ( a * 0.382 - 1.036 ) * a + 1.654 ) * a );
	// AO only removes ambient light: full effect where the pixel is lit by the sky alone,
	// a third of it on sunlit surfaces (still grounds objects without dirty halos)
	let ambientOnly = 1.0 - smoothstep( 0.12, 0.9, luminance( c ) );
	let k = select( post.aoStrength * mix( 0.35, 1.0, ambientOnly ), 0.0, isSky || covered );
	return c * mix( 1.0, aMB, k );
}

fn postSceneSample( uv: vec2f ) -> vec3f {
	${t?`return hazeApply( uv, vec4f( postColorAO( uv ), 1.0 ) ).rgb;`:`return postColorAO( uv );`}
}

fn fragment( in: FSIn ) -> vec4f {
	return underwaterComposite( in.uv, in.pos.xy );
}
`}),this.aoPass._pass||this.aoPass._build(),t&&!t._passes&&t._build(),e.renderShafts&&e.shaftPass,this._buildBloom(),this._buildMeter(),this._buildFinal(),this.profiler)for(let[e,t]of this.passes())this.profiler.track(`post `+e,t)}_buildBloom(){let e=e=>new Jn(1,1,{colors:[`rgba16float`],label:e});this.bloomScales=[.5,.25,.125,.0625,.03125],this.bloomDown=this.bloomScales.map((t,n)=>e(`bloomDown`+(n+1))),this.bloomUp=this.bloomScales.slice(0,4).map((t,n)=>e(`bloomUp`+(n+1)));let t=(e,t)=>new Zi({label:`bloom down`,colorFormats:[`rgba16float`],bindings:{bSrc:{texture:e}},code:`
fn bTap( uv: vec2f, texel: vec2f, x: f32, y: f32 ) -> vec3f { return textureSampleLevel( bSrc, smpLinearClamp, uv + texel * vec2f( x, y ), 0.0 ).rgb; }
fn karis( c: vec3f ) -> vec3f { return c / ( luminance( c ) + 1.0 ); }

fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let texel = 1.0 / vec2f( textureDimensions( bSrc ) );
	let a = bTap( uv, texel, -2.0, -2.0 ); let b = bTap( uv, texel, 0.0, -2.0 ); let c = bTap( uv, texel, 2.0, -2.0 );
	let d = bTap( uv, texel, -2.0, 0.0 ); let e = bTap( uv, texel, 0.0, 0.0 ); let f = bTap( uv, texel, 2.0, 0.0 );
	let g = bTap( uv, texel, -2.0, 2.0 ); let h = bTap( uv, texel, 0.0, 2.0 ); let i = bTap( uv, texel, 2.0, 2.0 );
	let j = bTap( uv, texel, -1.0, -1.0 ); let k = bTap( uv, texel, 1.0, -1.0 ); let l = bTap( uv, texel, -1.0, 1.0 ); let m = bTap( uv, texel, 1.0, 1.0 );
${t?`
	// weighted groups of four (Karis average) suppress fireflies
	let g0 = karis( ( j + k + l + m ) * 0.25 ) * 0.5;
	let g1 = karis( ( a + b + d + e ) * 0.25 ) * 0.125;
	let g2 = karis( ( b + c + e + f ) * 0.25 ) * 0.125;
	let g3 = karis( ( d + e + g + h ) * 0.25 ) * 0.125;
	let g4 = karis( ( e + f + h + i ) * 0.25 ) * 0.125;
	let s = g0 + g1 + g2 + g3 + g4;
	// undo the Karis tonemap on the result
	return vec4f( s / max( 1.0 - luminance( s ), 0.02 ), 1.0 );`:`
	let s = e * 0.125 + ( a + c + g + i ) * 0.03125 + ( b + d + f + h ) * 0.0625 + ( j + k + l + m ) * 0.125;
	return vec4f( s, 1.0 );`}
}
`}),n=(e,t)=>new Zi({label:`bloom up`,colorFormats:[`rgba16float`],bindings:{bSrc:{texture:e},bBase:{texture:t}},code:`
fn bTap( uv: vec2f, texel: vec2f, x: f32, y: f32 ) -> vec3f { return textureSampleLevel( bSrc, smpLinearClamp, uv + texel * vec2f( x, y ), 0.0 ).rgb; }
fn karis( c: vec3f ) -> vec3f { return c / ( luminance( c ) + 1.0 ); }

fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	let texel = 1.0 / vec2f( textureDimensions( bSrc ) );
	let s = ( bTap( uv, texel, 0.0, 0.0 ) * 4.0
		+ ( bTap( uv, texel, -1.0, 0.0 ) + bTap( uv, texel, 1.0, 0.0 ) + bTap( uv, texel, 0.0, -1.0 ) + bTap( uv, texel, 0.0, 1.0 ) ) * 2.0
		+ ( bTap( uv, texel, -1.0, -1.0 ) + bTap( uv, texel, 1.0, -1.0 ) + bTap( uv, texel, -1.0, 1.0 ) + bTap( uv, texel, 1.0, 1.0 ) ) ) / 16.0;
	return vec4f( textureSampleLevel( bBase, smpLinearClamp, uv, 0.0 ).rgb + s, 1.0 );
}
`}),r=this.bloomDown,i=this.bloomUp;this._bloomPasses=[[t(()=>this.taau.texture,!0),r[0]],[t(()=>r[0].texture,!1),r[1]],[t(()=>r[1].texture,!1),r[2]],[t(()=>r[2].texture,!1),r[3]],[t(()=>r[3].texture,!1),r[4]],[n(()=>r[4].texture,()=>r[3].texture),i[3]],[n(()=>i[3].texture,()=>r[2].texture),i[2]],[n(()=>i[2].texture,()=>r[1].texture),i[1]],[n(()=>i[1].texture,()=>r[0].texture),i[0]]],this.bloomTex=i[0],this.half=r[0],this.meterRT=r[3]}_buildMeter(){let e=``;for(let t=128;t>0;t>>=1)e+=`
	if ( t < ${t}u ) {
		sumL[ t ] += sumL[ t + ${t}u ];
		sumW[ t ] += sumW[ t + ${t}u ];
	}
	workgroupBarrier();`;this.meterKernel=new Li({label:`Auto Exposure`,modules:[Pr],bindings:{ae:{uniform:this.aeUniforms},aeTex:{texture:()=>this.meterRT.texture},aeExposure:{storage:this.exposure,access:`read_write`}},workgroupSize:[256,1,1],code:`
var<workgroup> sumL: array<f32, 256>;
var<workgroup> sumW: array<f32, 256>;
@compute @workgroup_size( WG_X, 1, 1 )
fn main( @builtin( local_invocation_id ) lid: vec3u ) {
	let t = lid.x;
	let size = textureDimensions( aeTex );
	let n = size.x * size.y;
	var accL = 0.0; var accW = 0.0;
	for ( var i = 0u; i < 160u; i++ ) {
		let idx = t + i * 256u;
		if ( idx < n ) {
			let x = idx % size.x; let y = idx / size.x;
			let c = textureLoad( aeTex, vec2i( i32( x ), i32( y ) ), 0 ).rgb;
			let l = log2( max( luminance( c ), 1e-4 ) );
			let uvc = vec2f( ( f32( x ) + 0.5 ) / f32( size.x ), ( f32( y ) + 0.5 ) / f32( size.y ) ) - 0.5;
			let w = max( 1.0 - length( uvc * vec2f( 1.0, 1.4 ) ) * 1.2, 0.15 );
			accL += l * w;
			accW += w;
		}
	}
	sumL[ t ] = accL;
	sumW[ t ] = accW;
	workgroupBarrier();
${e}
	if ( t == 0u ) {
		let avg = exp2( sumL[ 0 ] / max( sumW[ 0 ], 1e-4 ) );
		// the eye only partly compensates: dark scenes stay darker (dusk and night must not
		// look like day), and at night at most one extra stop
		let ratio = ae.refLum / avg;
		let partial = select( ratio, pow( ratio, 0.8 ), ratio > 1.0 );
		let tgt = clamp( partial, ae.min, mix( ae.max, 2.0, frame.night ) );
		let cur = aeExposure[ 0 ];
		let rate = select( ae.down, ae.up, tgt > cur );
		let k = 1.0 - exp( - frame.dt * rate );
		let next = exp2( mix( log2( max( cur, 1e-3 ) ), log2( tgt ), k ) );
		aeExposure[ 0 ] = select( 1.0, next, ae.enabled > 0.5 );
	}
}
`})}_buildFinal(){let e=[Pr,this.motionBlur.module,this.lens.module];this.flare&&e.push(this.flare.module),this._finalPass=new Zi({label:`final (grade + tonemap)`,colorFormats:[this.outputFormat],modules:e,bindings:{post:{uniform:this.uniforms},postResolved:{texture:()=>this.taau.output},postBloom:{texture:()=>this.bloomTex.texture},postHalf:{texture:()=>this.half.texture},postExposure:{storage:this.exposure,access:`read`}},code:Ul+`
fn tm( c: vec3f ) -> vec3f { return c / ( max( c.r, max( c.g, c.b ) ) + 1.0 ); }
fn loadResolved( p: vec2i ) -> vec3f { return textureLoad( postResolved, p, 0 ).rgb; }

// RCAS (AMD FSR1 robust contrast-adaptive sharpening) on the resolved image: TAA converges to a
// slightly soft image, RCAS restores the detail without halos (the lobe is limited by local
// contrast). Done on a tonemapped proxy of the HDR values and inverted afterwards.
fn rcas( uvIn: vec2f ) -> vec3f {
	let size = vec2i( textureDimensions( postResolved ) );
	let pc = clamp( vec2i( uvIn * vec2f( size ) ), vec2i( 1 ), size - 2 );
	let e = tm( loadResolved( pc ) );
	let b = tm( loadResolved( pc + vec2i( 0, -1 ) ) ); let d = tm( loadResolved( pc + vec2i( -1, 0 ) ) );
	let f = tm( loadResolved( pc + vec2i( 1, 0 ) ) ); let h = tm( loadResolved( pc + vec2i( 0, 1 ) ) );
	let mn4 = min( min( b, d ), min( f, h ) );
	let mx4 = max( max( b, d ), max( f, h ) );
	let hitMin = min( mn4, e ) / ( mx4 * 4.0 + 1e-5 );
	let hitMax = ( vec3f( 1.0 ) - max( mx4, e ) ) / ( mn4 * 4.0 - 4.0 );
	let lobeRGB = max( - hitMin, hitMax );
	// the sky (depth 0) is only sharpened lightly: clouds and cirrus are soft by nature, and the lobe
	// turned their sampling noise into fine grain (mbDepth: the scene depth, bound by the blur module)
	let dS = textureLoad( mbDepth, clamp( vec2i( uvIn * vec2f( textureDimensions( mbDepth ) ) ), vec2i( 0 ), vec2i( textureDimensions( mbDepth ) ) - 1 ), 0 );
	let skyK = select( 1.0, 0.3, dS < 1e-7 );
	let lobe = max( -0.1875, min( max( lobeRGB.r, max( lobeRGB.g, lobeRGB.b ) ), 0.0 ) ) * post.sharpen * skyK;
	let r = max( ( ( b + d + f + h ) * lobe + e ) / ( lobe * 4.0 + 1.0 ), vec3f( 0.0 ) );
	// back to HDR (inverse of the max-channel Reinhard)
	return r / max( 1.0 - max( r.r, max( r.g, r.b ) ), 1e-3 );
}

// integer hash (per pixel and frame) -> [0, 1)
fn postHash( p: vec2u, f: u32 ) -> f32 {
	var x = p.x * 1664525u + p.y * 1013904223u + f * 2654435761u;
	x ^= x >> 16u; x *= 0x7feb352du; x ^= x >> 15u; x *= 0x846ca68bu; x ^= x >> 16u;
	return f32( x >> 8u ) / 16777216.0;
}

fn bloomAt( uv: vec2f ) -> vec3f { return textureSampleLevel( postBloom, smpLinearClamp, uv, 0.0 ).rgb * post.bloom; }

fn lensSharp( uv: vec2f ) -> vec3f {
	var c = mbApply( rcas( uv ), uv ) + bloomAt( uv );
${this.flare?`	c += flareLight( uv );`:``}
	return c;
}
fn lensBlurred( uv: vec2f ) -> vec3f { return textureSampleLevel( postHalf, smpLinearClamp, uv, 0.0 ).rgb + bloomAt( uv ); }

fn fragment( in: FSIn ) -> vec4f {
	let uv = in.uv;
	var c = lensDroplets( uv ) * postExposure[ 0 ];
	// white balance nudge + saturation + contrast around mid grey (in linear HDR)
	c = c * vec3f( 1.0 + post.warmth, 1.0, 1.0 - post.warmth );
	let l = luminance( c );
	c = mix( vec3f( l ), c, post.saturation );
	c = pow( max( c, vec3f( 0.0 ) ) / 0.18, vec3f( post.contrast ) ) * 0.18;
	// vignette (elliptical, soft)
	let dv = ( uv - 0.5 ) * vec2f( 1.0, 0.8 );
	let v = 1.0 - smoothstep( 0.25, 0.75, length( dv ) ) * post.vignette;
	c = c * v;
	// fine film grain (luminance-weighted): triangular white noise on the real pixel grid, new every
	// frame (a fixed pattern on a fixed grid showed as diagonal hatching in dark gradients)
	let px = vec2u( in.pos.xy );
	let fi = frame.frameIndex;
	let n = ( postHash( px, fi ) + postHash( px + vec2u( 7919u, 104729u ), fi ) - 1.0 ) * 0.5;
	c = c + c * ( n * post.grain );
	// renderOutput: ACES filmic tone mapping with the exposure, sRGB transfer
	let t = acesFilmicToneMapping( c, frame.exposure );
	// +-1 LSB triangular dither before the 8-bit output: no banding in the sky gradients
	let dq = ( postHash( px + vec2u( 31337u, 271u ), fi ) + postHash( px + vec2u( 1013u, 65537u ), fi ) - 1.0 ) / 255.0;
	return vec4f( linearToSrgb( t ) + vec3f( dq ), 1.0 );
}
`})}_outputSize(){if(this.outputSize)return this.outputSize;let e=this.renderer;return e&&e.width?{width:e.width,height:e.height}:P.canvas?{width:P.canvas.width,height:P.canvas.height}:{width:1,height:1}}_resize(){let{width:e,height:t}=this._outputSize(),n=Math.max(1,Math.round(e*this.scale)),r=Math.max(1,Math.round(t*this.scale));if(e===this._outW&&t===this._outH&&n===this._inW&&r===this._inH)return;this._outW=e,this._outH=t,this._inW=n,this._inH=r,this.sceneRenderer.setSize(n,r),this.beauty.setSize(n,r),this.smaaIn.setSize(n,r),this.medium.setSize(n,r),this.underwater.setSize&&this.underwater.setSize(n,r),this.aoPass.resolutionScale=.5*this.scale,this.aoPass.setSize(e,t);let i=Math.round(e*.5*this.scale),a=Math.round(t*.5*this.scale);this.aoDepth.setSize(i,a),this.aoBlurX.setSize(i,a),this.aoBlurY.setSize(i,a),this.haze&&this.haze.setSize(e,t),this.taau.setSize(e,t),this.bloomDown&&(this.bloomScales.forEach((n,r)=>this.bloomDown[r].setSize(Math.round(e*n),Math.round(t*n))),this.bloomScales.slice(0,4).forEach((n,r)=>this.bloomUp[r].setSize(Math.round(e*n),Math.round(t*n)))),this.flare&&this.flare.setDepthHeight(r),this.lens.aspect.value=e/t}setScale(e){e!==this.scale&&(this.scale=e,this.sceneRenderer.scale=e,this.haze&&this.haze.setScale(e))}setBloom(e){this.params.bloom.value=e}internalSize(e=new E){return e.set(this._inW,this._inH)}beginFrame(){this._built||(this._build(),this._outW=0),this._resize();let e=this.camera;e.updateMatrixWorld(),e.matrixWorldInverse&&e.matrixWorldInverse.copy(e.matrixWorld).invert(),this.motionBlur.updateCamera(e),this.taau.advance();let[t,n]=this.aaMode===`taa`||this.aaMode===`smaataa`?this.taau.jitter():[0,0];ei(e,this._inW,this._inH,{jitterX:-t,jitterY:n,prevViewProj:this._hasPrev?this._prevVP:null,prevCameraPos:this._hasPrev?this._prevCamPos:null});let r=Jr.fields;r.outputResolution.value.set(this._outW,this._outH),this._prevVP.copy(r.viewProjNoJitter.value),this._prevCamPos.copy(r.cameraPos.value),this._hasPrev=!0}render(){if(this._built||this.beginFrame(),this._timers,this.motionBlur.compute(this._outW,this._outH),this._aoDepthPass.render({colorViews:[this.aoDepth.texture],clear:Hl}),this.aoPass.render(),this._aoBlurXPass.render({colorViews:[this.aoBlurX.texture],clear:Hl}),this._aoBlurYPass.render({colorViews:[this.aoBlurY.texture],clear:Hl}),this._mediumPass.render({colorViews:[this.medium.texture],clear:Hl}),this.underwater.renderShafts&&this.underwater.renderShafts(this.camera.position.y<Zr.cameraWaterHeight.value+ll+1),this.haze&&(this.haze.update(),this.haze.render()),this._beautyPass.render({colorViews:[this.beauty.texture],clear:Hl}),this.aaMode===`taa`||this.aaMode===`smaataa`)this.aaMode===`smaataa`&&this.aa.render(`smaa`,this.smaaIn.texture),this.taau.render();else{let e=this.taau,t=1-e._cur;this.aa.render(this.aaMode,e.history[t].textures[0]),e._cur=t,e._needsRestart=!0}for(let[e,t]of this._bloomPasses)e.render({colorViews:[t.texture],clear:Hl});let e=this.outputTexture?this.outputTexture.view({dimension:`2d`,mipLevelCount:1}):P.context.getCurrentTexture().createView();this._finalPass.render({colorViews:[e],clear:Hl}),this.meterKernel.dispatch([1,1,1])}endFrame(){this.taau.clearViewOffset(),this.taau.endFrame()}passes(){let e=[[`motion blur tiles`,this.motionBlur.tileKernel],[`motion blur neighbours`,this.motionBlur.neighborKernel],[`GTAO`,this.aoPass._pass],[`AO blur x`,this._aoBlurXPass],[`AO blur y`,this._aoBlurYPass],[`medium`,this._mediumPass]];return this.haze&&this.haze._passes&&(e.push([`haze march`,this.haze._passes.march],[`haze sun mask`,this.haze._passes.mask]),this.haze._passes.blur.forEach((t,n)=>e.push([`haze god rays `+n,t]))),this.underwater._shaftPass&&e.push([`underwater shafts`,this.underwater._shaftPass]),e.push([`beauty`,this._beautyPass],[`TAAU`,this.taau._resolve[0]],[`TAAU `,this.taau._resolve[1]]),this._bloomPasses.forEach(([t],n)=>e.push([`bloom `+n,t])),e.push([`final`,this._finalPass],[`auto exposure`,this.meterKernel]),this.flare&&e.push([`flare visibility`,this.flare.kernel]),e}},Gl=class{constructor(e,t,n){this.camera=e,this.dom=t,this.input=n,this.yaw=0,this.pitch=0,this.speed=8,this.enabled=!0,this.velocity=new k,this._fwd=new k,this._right=new k}setPose(e,t,n){this.camera.position.copy(e),this.yaw=t,this.pitch=n,this.apply()}apply(){this.camera.rotation.set(this.pitch,this.yaw,0,`YXZ`)}update(e){if(!this.enabled)return;let t=this.input,n=t.consumeLook();this.yaw-=n.x*.0022,this.pitch-=n.y*.0022,this.pitch=Math.max(-1.55,Math.min(1.55,this.pitch)),this.apply();let r=t.down(`ShiftLeft`)||t.down(`ShiftRight`),i=this.speed*(r?6:1);this.camera.getWorldDirection(this._fwd),this._right.crossVectors(this._fwd,this.camera.up).normalize();let a=new k;t.down(`KeyW`)&&a.add(this._fwd),t.down(`KeyS`)&&a.sub(this._fwd),t.down(`KeyD`)&&a.add(this._right),t.down(`KeyA`)&&a.sub(this._right),(t.down(`KeyE`)||t.down(`Space`))&&(a.y+=1),(t.down(`KeyQ`)||t.down(`KeyC`))&&--a.y,a.lengthSq()>0&&a.normalize().multiplyScalar(i),this.velocity.lerp(a,1-Math.exp(-e*8)),this.camera.position.addScaledVector(this.velocity,e)}},Kl={x:Z.helmX,z:Z.seatZ},ql=1.62,Jl=ql*.1,Yl=.3,Xl=1.75,Zl=1.35,Ql=1.1,$l=new k,eu=new k,tu=new k,nu=new k,ru=new D,iu=new he(0,0,0,`YXZ`),au=new k(0,1,0),ou=new D,su=new D,cu=new D,lu=new k,uu=.24,du=.36,fu=.75,pu=class{constructor({camera:e,input:t,terrain:n,colliders:r,query:i,boat:a,reef:o=null,audio:s=null}){this.camera=e,this.input=t,this.terrain=n,this.colliders=r,this.query=i,this.boat=a,this.reef=o,this.audio=s,this.mode=`walk`,this.camMode=`third`;let c=Sa.start||Sa.spawn;this.position=new k().copy(c.position),this.position.y=Math.max(n.heightAt(this.position.x,this.position.z),r?r.groundHeightAt(this.position.x,this.position.z,50):-1/0),this.velocity=new k,this.yaw=c.yaw,this.pitch=-.05,this.grounded=!1,this.bob=0,this.stepDist=0,this.waterH=0,this.waterMean=null,this.wade=0,this.camOff=0,this.camOffV=0,this._camY=null,this.floating=!0,this.slot=i.allocate(`player`,1),this.prompt=null,this.surface=`sand`,this.orbitYaw=0,this.orbitPitch=.22,this.orbitDist=13,this.helmYaw=0,this.helmPitch=-.05,this.camPos=new k,this.camInit=!1,this.wasUnder=!1,this.deckPos=new k,this.deckVel=new k,this.deckYaw=0,this.deckGrounded=!0,this._ashore=null,this._ashoreT=0,this.busy=!1}getViewDir(e){return e.set(0,0,-1).applyQuaternion(this.camera.quaternion)}waterHeight(){let e=this.query;if(!e.cpuValid)return 0;let t=e.cpu[this.slot*4];return Number.isFinite(t)?t:this.waterH||0}groundAt(e,t,n){let r=this.terrain.heightAt(e,t),i=this.colliders.groundHeightAt(e,t,n);return i>r&&(r=i),this.reef&&this.reef.floorHeightAt&&(r=Math.max(r,this.reef.floorHeightAt(e,t))),r}nearBoat(){if(!this.boat)return!1;let e=this.boat.toWorld(this.boat.model.boardPoint,$l),t=Math.hypot(e.x-this.position.x,e.z-this.position.z),n=Math.abs(e.y-this.position.y);return t<4.2&&n<3.2}update(e){let t=this.input;if(this.query.setPoint(this.slot,this.position.x,this.position.z),this.waterH=this.waterHeight(),this.waterMean=this.waterMean===null?this.waterH:this.waterMean+(this.waterH-this.waterMean)*(1-Math.exp(-e/4)),this.prompt=null,this.mode===`boat`){this.updateBoat(e);return}if(this.mode===`deck`){this.updateDeck(e);return}let n=t.consumeLook();if(this.yaw-=n.x*.0022,this.pitch=T.clamp(this.pitch-n.y*.0022,-1.5,1.5),this.nearBoat()&&!this.busy&&(this.prompt={key:`E`,text:`上船`},t.hit(`KeyE`))){this.boardBoat();return}let r=this.mode;this.mode===`walk`?this.updateWalk(e):this.updateSwim(e);let i=this.position.clone();this.mode===`walk`?i.y+=ql+Math.sin(this.bob)*.035*(1-.6*this.wade):i.y+=Jl,this._camY===null||this.camera.position.y!==this._camY?(this.camOff=0,this.camOffV=0):this.mode!==r&&(this.camOff=this._camY-i.y);let a=Math.exp(-6*e),o=(this.camOffV+6*this.camOff)*e;this.camOff=(this.camOff+o)*a,this.camOffV=(this.camOffV-6*o)*a,i.y+=this.camOff,this.camera.position.copy(i),this._camY=this.camera.position.y,this.camera.quaternion.setFromEuler(iu.set(this.pitch,this.yaw,0))}updateWalk(e){let t=this.input;tu.set(-Math.sin(this.yaw),0,-Math.cos(this.yaw)),nu.set(-tu.z,0,tu.x);let n=new k;t.down(`KeyW`)&&n.add(tu),t.down(`KeyS`)&&n.sub(tu),t.down(`KeyD`)&&n.add(nu),t.down(`KeyA`)&&n.sub(nu),n.lengthSq()>0&&n.normalize();let r=this.waterH-this.position.y,i=T.clamp(r/1.2,0,1);this.wade=i;let a=t.down(`ShiftLeft`)||t.down(`ShiftRight`),o=(a?6.2:3)*T.lerp(1,.42,i),s=this.grounded?14:2.5,c=1-Math.exp(-s*e);this.velocity.x+=(n.x*o-this.velocity.x)*c,this.velocity.z+=(n.z*o-this.velocity.z)*c,this.grounded&&t.hit(`Space`)&&r<.9&&(this.velocity.y=4.6,this.grounded=!1),this.velocity.y-=9.81*e,r>0&&this.velocity.multiplyScalar(Math.exp(-e*r*.8));let l=this.position,u=l.clone();l.addScaledVector(this.velocity,e),this.colliders.resolveCapsule(l,Yl,Xl,.4);let d=this.groundAt(l.x,l.z,l.y+.45);l.y<=d?(l.y=d,this.velocity.y<0&&(this.velocity.y=0),this.grounded=!0):this.grounded=l.y-d<.06;let f=Math.hypot(l.x-u.x,l.z-u.z);if(this.grounded){this.bob+=f*2.4,this.stepDist+=f;let e=a?.9:.62;this.stepDist>e&&(this.stepDist=0,this.surface=this.surfaceType(r),this.audio&&this.audio.footstep(this.surface))}if(this.waterMean-l.y>Zl){let e=this.grounded;this.mode=`swim`,e&&(l.y=Math.max(l.y,this.waterH-Jl+.1)),this.velocity.y=e?0:Math.max(this.velocity.y*.3,-2.5),this.audio&&this.audio.splash(e?.2:.5,l)}}surfaceType(e){let t=this.position;if(e>.12)return`water`;if(this.colliders.groundHeightAt(t.x,t.z,t.y+.1)>this.terrain.heightAt(t.x,t.z)+.05)return`wood`;let n=this.terrain.heightAt(t.x,t.z);return n<.6?`wetsand`:n>3.6?`grass`:`sand`}updateSwim(e){let t=this.input,n=this.position,r=this.waterH;tu.set(0,0,-1).applyEuler(iu.set(this.pitch,this.yaw,0)),nu.set(-Math.cos(this.yaw),0,Math.sin(this.yaw)).negate();let i=new k;t.down(`KeyW`)&&i.add(tu),t.down(`KeyS`)&&i.sub(tu),t.down(`KeyD`)&&i.add(nu),t.down(`KeyA`)&&i.sub(nu),t.down(`Space`)&&(i.y+=1),(t.down(`KeyC`)||t.down(`ControlLeft`))&&--i.y,i.lengthSq()>0&&i.normalize(),this.floating&&n.y>r-.45&&i.y>-.25&&!t.down(`KeyC`)&&(i.y=Math.max(i.y,0));let a=t.down(`ShiftLeft`)||t.down(`ShiftRight`)?2.5:1.5,o=1-Math.exp(-e*3);this.velocity.lerp(i.multiplyScalar(a),o);let s=r-Jl+.1;t.down(`KeyC`)||t.down(`KeyW`)&&this.pitch<-.35||i.y<-.1?this.floating=!1:n.y>s-.15&&(this.floating=!0),this.floating&&(n.y+=(s-n.y)*(1-Math.exp(-e*5)),this.velocity.y>0&&(this.velocity.y*=.5)),n.addScaledVector(this.velocity,e),n.y=Math.min(n.y,r+.05),this.colliders.resolveCapsule(n,Yl,1,0);let c=this.groundAt(n.x,n.z,n.y+.3);n.y<c+.25&&(n.y=c+.25),this.stepDist+=this.velocity.length()*e,this.stepDist>1.3&&(this.stepDist=0,this.audio&&this.audio.swimStroke());let l=this.camera.position.y<r-.05;if(l!==this.wasUnder&&this.audio&&(l?this.audio.submerge():this.audio.emerge()),this.wasUnder=l,this.waterMean-c<Ql&&(this.mode=`walk`,n.y=c,this.velocity.set(this.velocity.x,0,this.velocity.z)),this.colliders.boxes){for(let r of this.colliders.boxes)if(r.tag===`ladder`&&Math.hypot(r.center.x-n.x,r.center.z-n.z)<1.1){if(this.prompt={key:`Space`,text:`爬梯子`},t.down(`Space`)||t.down(`KeyW`)){let t=this.colliders.groundHeightAt(r.center.x,r.center.z,10);if(t>n.y&&(n.y+=e*1.6,n.y>t-1)){let e=Sa.pier.deckHeight;n.set(r.center.x-Math.sign(r.center.x-Sa.pier.x)*1.2,e,r.center.z),this.mode=`walk`,this.velocity.set(0,0,0)}}break}}}boardBoat(){let e=this.boat;this.mode=`deck`,this.deckPos.copy(e.model.boardPoint),this.deckVel.set(0,0,0),this.deckYaw=this.yaw-(e.getYaw()+Math.PI),this.deckGrounded=!0,this._ashore=null,this._ashoreT=0,this.velocity.set(0,0,0),this._camY=null,this.deckToWorld()}takeHelm(){this.mode=`boat`,this.boat.driven=!0,this.boat.moored=!1,this.helmYaw=0,this.helmPitch=-.05,this.orbitYaw=this.boat.getYaw()+Math.PI,this.camInit=!1,this.audio&&this.audio.engineStart()}leaveHelm(){let e=this.boat;e.driven=!1,e.throttle=0,this.mode=`deck`,this.deckPos.set(Kl.x+.45,e.model.lines.deckY,Kl.z-.1),this.deckVel.set(0,0,0),this.deckYaw=this.helmYaw,this.pitch=this.helmPitch,this.deckGrounded=!0,this._camY=null,this.audio&&this.audio.engineStop(),this.deckToWorld()}enterBoat(){this.boardBoat(),this.takeHelm()}exitBoat(e=null,t=0){let n=this.boat,r=n.driven;n.driven=!1,n.throttle=0;let i=t?null:this.ashoreTarget(),a=Sa.boatDock.position;if(n.position.distanceTo(a)<14&&n.speed<1.5&&(n.moored=!0,n.mooring.anchor.set(n.position.x,0,n.position.z),n.mooring.heading=n.getYaw()),e&&(i=e),i)this.position.set(i.out.x,i.g,i.out.z),this.mode=`walk`;else{let e=n.toWorld(new k(2.2*(t||1),0,0),new k);this.waterH=this.waterMean=n.position.y,this.position.set(e.x,n.position.y-.2,e.z),this.mode=`swim`,this.audio&&this.audio.splash(.8,this.position)}this.velocity.set(0,0,0),this.yaw=n.getYaw()+Math.PI,this._camY=null,this.audio&&r&&this.audio.engineStop()}ashoreTarget(){let e=this.boat,t=this.query.cpuValid?this.query.cpu[0]:0,n=eu.set(1,0,0).applyQuaternion(e.quaternion).setY(0).normalize(),r=n.x,i=n.z,a=null,o=1/0;for(let n of e.model.exitPoints){let s=e.toWorld(n,new k),c=Math.sign(n.x)||1;for(let e of[.9,1.4,2]){let l=new k(s.x+r*c*e,s.y,s.z+i*c*e),u=this.groundAt(l.x,l.z,s.y+2.5),d=u-s.y;if(d>1.7||d<-1.2||u<t-.3)continue;let f=Math.abs(d)+e*.2;f<o&&(o=f,a={out:l,g:u,ep:n})}}return a}deckBase(e){let t=this.boat;return ou.setFromAxisAngle(au,t.getYaw()+Math.PI),su.copy(t.quaternion).multiply(cu.setFromAxisAngle(au,Math.PI)),e.slerpQuaternions(su,ou,.55)}deckToWorld(){let e=this.boat;e.toWorld(this.deckPos,this.position),this.yaw=e.getYaw()+Math.PI+this.deckYaw}deckGroundAt(e,t,n){let r=this.boat.model.lines.deckY;for(let i of this.boat.model.colliders){if(!i.walkable||Math.abs(e-i.center.x)>i.half.x||Math.abs(t-i.center.z)>i.half.z)continue;let a=i.center.y+i.half.y;a<=n&&a>r&&(r=a)}return r}updateDeck(e){let t=this.input,n=this.boat,r=n.model.lines,i=t.consumeLook();this.deckYaw-=i.x*.0022,this.pitch=T.clamp(this.pitch-i.y*.0022,-1.5,1.5);let a=Math.sin(this.deckYaw),o=Math.cos(this.deckYaw);tu.set(a,0,o),nu.set(-o,0,a),lu.set(0,0,0),t.down(`KeyW`)&&lu.add(tu),t.down(`KeyS`)&&lu.sub(tu),t.down(`KeyD`)&&lu.add(nu),t.down(`KeyA`)&&lu.sub(nu),lu.lengthSq()>0&&lu.normalize();let s=t.down(`ShiftLeft`)?2.6:1.6,c=1-Math.exp(-12*e),l=this.deckVel;l.x+=(lu.x*s-l.x)*c,l.z+=(lu.z*s-l.z)*c,this.deckGrounded&&t.hit(`Space`)&&(l.y=3.2,this.deckGrounded=!1),l.y-=9.81*e;let u=this.deckPos,d=u.x,f=u.z;u.addScaledVector(l,e);for(let e=0;e<2;e++)for(let e of n.model.colliders){if(!e.solid)continue;let t=e.center.y+e.half.y,n=e.center.y-e.half.y;if(t<=u.y+du||n>=u.y+Xl)continue;let r=e.half.x+uu,i=e.half.z+uu,a=u.x-e.center.x,o=u.z-e.center.z;if(Math.abs(a)>=r||Math.abs(o)>=i)continue;let s=r-Math.abs(a),c=i-Math.abs(o);s<c?(u.x+=Math.sign(a||d-e.center.x||1)*s,l.x=0):(u.z+=Math.sign(o||f-e.center.z||1)*c,l.z=0)}u.z=T.clamp(u.z,r.zAft+r.shell+uu,4);let p=Math.max(.15,r.halfBreadth(r.tAtSheerZ(u.z),Math.max(u.y,r.deckY))-r.shell-uu);u.x=T.clamp(u.x,-p,p);let m=this.deckGroundAt(u.x,u.z,u.y+du);u.y<=m?(u.y=m,l.y<0&&(l.y=0),this.deckGrounded=!0):this.deckGrounded=u.y-m<.04;let h=Math.hypot(u.x-d,u.z-f);this.deckGrounded&&(this.bob+=h*2.4,this.stepDist+=h,this.stepDist>.6&&(this.stepDist=0,this.audio&&this.audio.footstep(`wood`))),this.deckToWorld();let g=Kl.x,_=Kl.z,v=Math.hypot(u.x-g,u.z-_)<fu&&!this.busy;if(this._ashoreT-=e,this._ashoreT<=0&&(this._ashoreT=.25,this._ashore=n.speed<2.5?this.ashoreTarget():null),v){if(this.prompt={key:`E`,text:`掌舵`},t.hit(`KeyE`)){this.takeHelm();return}}else if(!this.busy){let e=this._ashore&&this._ashore.ep,r=n.model.exitPoints.some(e=>Math.hypot(u.x-e.x,u.z-e.z)<1.3);if(e&&Math.hypot(u.x-e.x,u.z-e.z)<1.3){if(this.prompt={key:`E`,text:`上岸`},t.hit(`KeyE`)){this.exitBoat(this._ashore);return}}else if(r&&(this.prompt={key:`E`,text:`跳下船`},t.hit(`KeyE`))){this.exitBoat(null,Math.sign(u.x)||1);return}}let y=$l.set(u.x,u.y+ql+Math.sin(this.bob)*.02,u.z);n.toWorld(y,this.camera.position),this._camY=this.camera.position.y,this.deckBase(ru),this.camera.quaternion.copy(ru).multiply(ou.setFromEuler(iu.set(this.pitch,this.deckYaw,0)))}updateBoat(e){let t=this.input,n=this.boat,r=t.consumeLook(),i=t.consumeWheel();if(t.hit(`KeyV`)&&(this.camMode=this.camMode===`first`?`third`:`first`),t.hit(`KeyE`)){this.leaveHelm();return}let a=0;t.down(`KeyW`)&&(a=t.down(`ShiftLeft`)?1:.7),t.down(`KeyS`)&&(a=-.6);let o=0;if(t.down(`KeyA`)&&(o+=1),t.down(`KeyD`)&&--o,n.setInput(a,o,e),this.prompt={key:`E`,text:`離開船舵   ·   V  切換視角`},n.toWorld(n.model.helmEye,this.position),this.position.y-=ql,this.camMode===`first`){this.helmYaw=T.clamp(this.helmYaw-r.x*.0022,-2.2,2.2),this.helmPitch=T.clamp(this.helmPitch-r.y*.0022,-1.2,1);let e=n.toWorld(n.model.helmEye,new k);this.camera.position.copy(e);let t=n.quaternion,i=new D().setFromAxisAngle(new k(0,1,0),n.getYaw()+Math.PI),a=new D().slerpQuaternions(t.clone().multiply(new D().setFromAxisAngle(new k(0,1,0),Math.PI)),i,.55),o=new D().setFromEuler(iu.set(this.helmPitch,this.helmYaw,0));this.camera.quaternion.copy(a).multiply(o)}else{if(this.orbitYaw-=r.x*.003,this.orbitPitch=T.clamp(this.orbitPitch+r.y*.003,-.05,1.2),this.orbitDist=T.clamp(this.orbitDist*(1+i*.08),6,40),n.speed>2&&Math.abs(r.x)<.5){let t=n.getYaw()+Math.PI-this.orbitYaw;t=Math.atan2(Math.sin(t),Math.cos(t)),this.orbitYaw+=t*(1-Math.exp(-e*.8))}let t=n.toWorld(new k(0,1.4,0),new k),a=new k(Math.sin(this.orbitYaw)*Math.cos(this.orbitPitch),Math.sin(this.orbitPitch),Math.cos(this.orbitYaw)*Math.cos(this.orbitPitch)).multiplyScalar(this.orbitDist),o=t.clone().add(a);o.y=Math.max(o.y,this.waterH+.7),this.camInit||=(this.camPos.copy(o),!0),this.camPos.lerp(o,1-Math.exp(-e*6)),this.camera.position.copy(this.camPos),this.camera.lookAt(t)}}},mu={silverside:{name:`硬頭銀漢魚`,sci:`Atherinomorus stipes`,lw:[.0074,3.1],model:`silverside`,habitat:{shallows:1,pier:.6,bay:.2},kg:[.02,.08],price:3,fight:.05,stamina:1.5,time:`any`,rarity:.2},mullet:{name:`烏魚`,sci:`Mugil cephalus`,lw:[.0112,2.98],model:`mullet`,habitat:{shallows:1,pier:.4},kg:[.4,2.2],price:5,fight:.3,stamina:5,time:`day`,rarity:.8},needlefish:{name:`扁尾鶴鱵`,sci:`Tylosurus crocodilus`,lw:[.0012,3.1],model:`needlefish`,habitat:{shallows:.7,bay:.5,pier:.3},kg:[.5,2.5],price:4,fight:.45,stamina:5,time:`day`,rarity:.5},sergeant:{name:`條紋豆娘魚`,sci:`Abudefduf saxatilis`,lw:[.0234,3],model:`sergeant`,habitat:{pier:1,reef:.8},kg:[.1,.35],price:6,fight:.15,stamina:2.5,time:`day`,rarity:1},grunt:{name:`藍紋石鱸`,sci:`Haemulon sciurus`,lw:[.0145,3.06],model:`grunt`,habitat:{pier:1,reef:.8,bay:.2},kg:[.3,1.2],price:7,fight:.25,stamina:4,time:`any`,rarity:1},yellowtail:{name:`黃尾笛鯛`,sci:`Ocyurus chrysurus`,lw:[.0137,2.98],model:`yellowtail`,habitat:{reef:1,pier:.4,bay:.4},kg:[.4,1.6],price:12,fight:.4,stamina:5,time:`dawnDusk`,rarity:.9},chromis:{name:`青藍光鰓魚`,sci:`Chromis cyanea`,lw:[.0209,3],model:`chromis`,habitat:{reef:1},kg:[.03,.1],price:4,fight:.05,stamina:1.5,time:`day`,rarity:.4},tang:{name:`藍倒吊`,sci:`Acanthurus coeruleus`,lw:[.0282,2.95],model:`tang`,habitat:{reef:1},kg:[.2,.6],price:8,fight:.2,stamina:3,time:`day`,rarity:.6},wrasse:{name:`大豬齒魚`,sci:`Lachnolaimus maximus`,lw:[.0151,3.07],model:`wrasse`,habitat:{reef:.8,bay:.3},kg:[.5,4],price:16,fight:.35,stamina:6,time:`day`,rarity:.35},parrot:{name:`翡翠鸚哥魚`,sci:`Sparisoma viride`,lw:[.0151,3.06],model:`parrot`,habitat:{reef:1},kg:[.8,4],price:9,fight:.35,stamina:6,time:`day`,rarity:.5},angel:{name:`女王神仙魚`,sci:`Holacanthus ciliaris`,lw:[.0302,2.94],model:`angel`,habitat:{reef:1},kg:[.4,1.6],price:14,fight:.25,stamina:4,time:`day`,rarity:.3},jack:{name:`大西洋鰺`,sci:`Caranx hippos`,lw:[.02,2.93],model:`jack`,habitat:{shallows:.5,pier:.7,bay:.8},kg:[1,9],price:6,fight:.75,stamina:12,time:`dawnDusk`,rarity:.5},barracuda:{name:`大梭魚`,sci:`Sphyraena barracuda`,lw:[.0051,3.08],model:`barracuda`,habitat:{reef:.5,bay:.8,deep:.5},kg:[2,16],price:5,fight:.7,stamina:11,time:`any`,rarity:.45},grouper:{name:`拿騷石斑`,sci:`Epinephelus striatus`,lw:[.0107,3.07],model:`grouper`,habitat:{reef:.6,deep:.6},kg:[3,14],price:15,fight:.6,stamina:12,time:`any`,rarity:.3},redSnapper:{name:`紅笛鯛`,sci:`Lutjanus campechanus`,lw:[.0137,2.98],model:`redSnapper`,habitat:{deep:1,bay:.2},kg:[1.5,9],price:18,fight:.5,stamina:9,time:`any`,rarity:.7},tuna:{name:`黑鰭鮪`,sci:`Thunnus atlanticus`,lw:[.0145,3],model:`tuna`,habitat:{deep:1},kg:[3,14],price:16,fight:.85,stamina:16,time:`dawnDusk`,rarity:.5},mahi:{name:`鬼頭刀`,sci:`Coryphaena hippurus`,lw:[.0079,3],model:`mahi`,habitat:{deep:.8},kg:[4,18],price:14,fight:.8,stamina:15,time:`day`,rarity:.4},tarpon:{name:`大西洋海鰱`,sci:`Megalops atlanticus`,lw:[.0077,3.02],model:`tarpon`,habitat:{pier:.35,bay:.5,shallows:.15},kg:[10,45],price:4,fight:1,stamina:24,time:`night`,rarity:.2}},hu=Object.keys(mu);function gu(e,t){let n=mu[e],r=(t-n.kg[0])/Math.max(n.kg[1]-n.kg[0],1e-6);return Math.max(1,Math.round(n.price*t*(1+.25*Math.max(0,r-.7)/.3)))}function _u(e,t){let[n,r]=mu[e].lw;return(Math.max(t,.001)*1e3/n)**(1/r)}function vu({depth:e,reefDist:t,pierDist:n}){let r={shallows:0,reef:0,pier:0,bay:0,deep:0};return e<.25?r:(r.shallows=Cu(3.5,1,e),r.reef=Cu(12,-6,t)*Cu(.8,2.5,e),r.pier=Cu(9,2,n)*Cu(.6,2,e),r.bay=Cu(1.5,4,e)*(1-Cu(18,30,e)),r.deep=Cu(16,28,e),r)}function yu(e,t){let n=Math.exp(-((t-6.5)**2)/2.5),r=Math.exp(-((t-18.5)**2)/2.5),i=+(t<5.5||t>19.5),a=t>7&&t<18?1:.35;switch(e){case`day`:return .25+.75*a*(1-i);case`dawnDusk`:return .3+.7*Math.max(n,r)+.1*a;case`night`:return .15+.85*Math.max(i,r*.8);default:return .8+.2*Math.max(n,r)}}function bu(e,t,n=Math.random){let r=0,i=[];for(let n of hu){let a=mu[n],o=0;for(let t in a.habitat)o+=a.habitat[t]*e[t];let s=o*a.rarity*yu(a.time,t);i.push(s),r+=s}if(r<1e-4)return null;let a=n()*r;for(let e=0;e<i.length;e++)if(a-=i[e],a<=0)return hu[e];return hu[hu.length-1]}function xu(e,t=Math.random){let[n,r]=mu[e].kg,i=t()**2.2;return n+(r-n)*i}function Su(e,t,n=Math.random){let r=0;for(let t in e)r+=e[t];if(r<.05)return 1/0;r=Math.max(r,.35);let i=8/(Math.min(r,1.6)*(t>6&&t<19?1:.8));return 2+-Math.log(1-n()*.98)*i*.6}function Cu(e,t,n){let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)}var wu=class{constructor({species:e,kg:t,lineKg:n=7,reelSpeed:r=1.1,distance:i=15,rng:a=Math.random}){let o=mu[e];this.species=e,this.kg=t,this.rng=a,this.reelSpeed=r,this.power=Math.min(2.2,(.25+.75*o.fight)*(t/Math.max(n*.5,.2))**.55),this.staminaMax=o.stamina*Math.max(t/o.kg[1],.15)**.35,this.stamina=1,this.distance=i,this.maxDistance=Math.max(60,i+40),this.tension=.3,this.surge=0,this.slack=0,this.time=0,this.band=[.3,.85],this.overload=0,this._nextSurge=1.2+a()*2,this._surgeT=0,this.state=`fighting`}update(e,t){if(this.state!==`fighting`)return this.state;this.time+=e;let n=1-this.stamina;this._nextSurge-=e,this._nextSurge<=0&&this._surgeT<=0&&(this._surgeT=.8+this.rng()*1.2*(1-n*.6),this._nextSurge=(2+this.rng()*3)*(1+n)),this._surgeT-=e;let r=+(this._surgeT>0);this.surge+=(r-this.surge)*(1-Math.exp(-e*6));let i=this.power*(.35+.65*this.surge)*(1-.65*n),a=t?.25+i*.95+.25:i*.72,o=t?2.2:3;this.tension+=(a-this.tension)*(1-Math.exp(-e*o)),t?this.distance-=this.reelSpeed*e*(1.15-.6*this.surge*(1-n)):this.distance+=i*1.4*e,this.distance=Math.max(0,this.distance);let s=this.tension>=this.band[0]&&this.tension<=this.band[1];return this.stamina=Math.max(0,this.stamina-e/this.staminaMax*(s?1:.3)),this.overload=this.tension>1?this.overload+e:Math.max(0,this.overload-e*2),this.overload>.45?this.state=`snapped`:(this.slack=this.tension<.12?this.slack+e:Math.max(0,this.slack-e*2),this.slack>4||this.distance>this.maxDistance?this.state=`escaped`:this.distance<1.2&&(this.state=`caught`)),this.state}},Tu={line:{name:`魚線`,levels:[{cost:0,label:`8 磅尼龍線`,lineKg:7},{cost:60,label:`15 磅尼龍線`,lineKg:13},{cost:180,label:`30 磅編織線`,lineKg:26},{cost:450,label:`60 磅編織線`,lineKg:50}]},reel:{name:`捲線器`,levels:[{cost:0,label:`老舊紡車捲線器`,reelSpeed:1.1},{cost:90,label:`滑順紡車捲線器`,reelSpeed:1.6},{cost:320,label:`鼓式捲線器`,reelSpeed:2.2}]},rod:{name:`釣竿`,levels:[{cost:0,label:`別人用過的舊釣竿`,castM:22},{cost:75,label:`7 呎碳纖釣竿`,castM:32},{cost:260,label:`9 呎灘釣竿`,castM:45}]},hold:{name:`魚艙`,levels:[{cost:0,label:`保冷箱`,holdKg:30},{cost:120,label:`冰桶`,holdKg:70},{cost:400,label:`保溫魚艙`,holdKg:160}]},fuel:{name:`油箱`,levels:[{cost:0,label:`40 公升油箱`,fuelL:40},{cost:150,label:`80 公升油箱`,fuelL:80},{cost:380,label:`150 公升油箱`,fuelL:150}]},engine:{name:`引擎`,levels:[{cost:0,label:`老柴油引擎`,speedMul:1},{cost:300,label:`翻修柴油引擎`,speedMul:1.15},{cost:700,label:`渦輪柴油引擎`,speedMul:1.3}]},fishFinder:{name:`探魚器`,levels:[{cost:0,label:`無`,finder:!1},{cost:250,label:`探魚器（HUD 顯示水深與魚群）`,finder:!0}]},lights:{name:`船燈`,levels:[{cost:0,label:`只有航行燈`,deckLights:!1},{cost:140,label:`夜釣甲板探照燈`,deckLights:!0}]}},Eu=1.5;function Du(e){return .0025+.024*e*e}function Ou(e,t){let n=Tu[t].levels,r=(e[t]|0)+1;return r<n.length?{index:r,...n[r]}:null}function ku(){let e={};for(let t in Tu)e[t]=0;return e}function Au(e){let t={};for(let n in Tu){let r=Tu[n].levels,i=Math.max(0,Math.min(r.length-1,e[n]|0));for(let[e,n]of Object.entries(r[i]))e!==`cost`&&e!==`label`&&(t[e]=n)}return t}var ju=`tidewater.save.v1`,Mu=class{constructor(e=Nu()){this.storage=e,this.money=0,this.inventory=[],this.log={},this.lastCatch=null,this.upgrades=ku(),this.fuel=null,this._nextId=1,this.listeners=new Set}get stats(){return Au(this.upgrades)}get holdKg(){let e=0;for(let t of this.inventory)e+=t.kg;return e}get holdValue(){let e=0;for(let t of this.inventory)e+=t.value;return e}fits(e){return this.holdKg+e<=this.stats.holdKg+1e-6}addFish(e,t,n=12){t=Math.round(t*100)/100;let r=Math.round(_u(e,t)),i=this.log[e]||(this.log[e]={count:0,bestKg:0}),a=i.count===0,o=i.bestKg,s=i.bestCm??(o>0?Math.round(_u(e,o)):0),c=!a&&t>o;i.count++,t>o&&(i.bestKg=t,i.bestCm=r);let l=gu(e,t),u=this.fits(t);if(this.lastCatch={species:e,kg:t,cm:r,value:l,newSpecies:a,record:c,prevBestKg:o,prevBestCm:s,kept:u},!u)return this.save(),this.emit(),null;let d={id:this._nextId++,species:e,kg:t,cm:r,value:l,caughtAt:n,record:c};return this.inventory.push(d),this.save(),this.emit(),d}sell(e=null){let t=[],n=[];for(let r of this.inventory)(e===null||e.includes(r.id)?n:t).push(r);let r=0;for(let e of n)r+=e.value;this.inventory=t,this.money+=r;try{r>0&&window.parent!==window&&window.parent.postMessage({type:`tidewater-sell`,total:r,count:n.length,tx:crypto.randomUUID?crypto.randomUUID():Date.now()+`-`+Math.random()},location.origin)}catch{}return this.save(),this.emit(),{total:r,count:n.length}}release(e){this.inventory=this.inventory.filter(t=>t.id!==e),this.save(),this.emit()}spend(e){return e>this.money?!1:(this.money-=e,this.save(),this.emit(),!0)}buy(e){if(!Tu[e])return null;let t=Ou(this.upgrades,e);return!t||t.cost>this.money?null:(this.money-=t.cost,this.upgrades[e]=t.index,e===`fuel`&&(this.fuel=null),this.save(),this.emit(),t)}get fuelL(){return this.fuel===null?this.stats.fuelL:Math.min(this.fuel,this.stats.fuelL)}burn(e){return this.fuel=Math.max(0,this.fuelL-e),this.fuel}refuelCost(){return Math.ceil((this.stats.fuelL-this.fuelL)*Eu)}refuel(){let e=this.stats.fuelL-this.fuelL,t=Math.min(e,Math.floor(this.money/Eu));return t<=0?0:(this.money-=Math.ceil(t*Eu),this.fuel=this.fuelL+t,this.fuel>=this.stats.fuelL-.001&&(this.fuel=null),this.save(),this.emit(),t)}onChange(e){return this.listeners.add(e),()=>this.listeners.delete(e)}emit(){for(let e of this.listeners)e(this)}toJSON(){return{v:1,money:this.money,inventory:this.inventory,log:this.log,upgrades:this.upgrades,fuel:this.fuel,nextId:this._nextId}}fromJSON(e){if(!e||e.v!==1)return!1;this.money=Number.isFinite(e.money)?e.money:0,this.inventory=Array.isArray(e.inventory)?e.inventory.filter(e=>e&&mu[e.species]&&Number.isFinite(e.kg)):[];for(let e of this.inventory)Number.isFinite(e.cm)||(e.cm=Math.round(_u(e.species,e.kg)));this.log=e.log&&typeof e.log==`object`?e.log:{};for(let[e,t]of Object.entries(this.log))mu[e]&&t&&t.bestKg>0&&!Number.isFinite(t.bestCm)&&(t.bestCm=Math.round(_u(e,t.bestKg)));return this.upgrades={...ku(),...e.upgrades||{}},this.fuel=Number.isFinite(e.fuel)?e.fuel:null,this._nextId=Math.max(e.nextId|0,...this.inventory.map(e=>e.id+1),1),!0}save(){if(this.storage)try{this.storage.setItem(ju,JSON.stringify(this.toJSON()))}catch{}}load(){if(!this.storage)return!1;try{let e=this.storage.getItem(ju);return e?this.fromJSON(JSON.parse(e)):!1}catch{return!1}}reset(){this.money=0,this.inventory=[],this.log={},this.upgrades=ku(),this.fuel=null,this.save(),this.emit()}};function Nu(){try{return typeof localStorage<`u`?localStorage:null}catch{return null}}var Q={plain:0,wood:1,cloth:2,skin:3,cork:4,rusty:5,woodX:6,woodZ:7,carbon:8,thread:9,eva:10,braid:11,machined:12,knurl:13,rubber:14},Pu=new ar({name:`gameProps`,deps:[Pr],code:`
fn gpHash( p: vec3f ) -> f32 { return fract( sin( dot( p, vec3f( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
fn gpNoise( p: vec3f ) -> f32 {
	let i = floor( p ); let f = fract( p ); let u = f * f * ( 3.0 - 2.0 * f );
	let a = mix( mix( gpHash( i ), gpHash( i + vec3f( 1, 0, 0 ) ), u.x ), mix( gpHash( i + vec3f( 0, 1, 0 ) ), gpHash( i + vec3f( 1, 1, 0 ) ), u.x ), u.y );
	let b = mix( mix( gpHash( i + vec3f( 0, 0, 1 ) ), gpHash( i + vec3f( 1, 0, 1 ) ), u.x ), mix( gpHash( i + vec3f( 0, 1, 1 ) ), gpHash( i + vec3f( 1, 1, 1 ) ), u.x ), u.y );
	return mix( a, b, u.z );
}
fn gpFbm( p: vec3f ) -> f32 { return gpNoise( p ) * 0.55 + gpNoise( p * 2.13 + 7.1 ) * 0.3 + gpNoise( p * 4.7 + 3.3 ) * 0.15; }
fn gpBump( P: vec3f, N: vec3f, height: f32 ) -> vec3f {
	let dPdx = dpdx( P ); let dPdy = dpdy( P );
	let r1 = cross( dPdy, N ); let r2 = cross( N, dPdx );
	let det = dot( dPdx, r1 );
	let grad = sign( det ) * ( dpdx( height ) * r1 + dpdy( height ) * r2 );
	return normalize( abs( det ) * N - grad + N * 1e-12 );
}
`});function Fu(e=`gameProp`,t={}){let n=Oa({vertexColors:!0,modules:[Pu],attributes:{aux:`vec4f`},varyings:{vAux:`vec4f`,vLocal:`vec3f`},uniforms:t.uniforms||{},vertex:`
	o.vAux = v.aux;
	o.vLocal = v.position;
`+(t.vertex||``)});return n.name=e,t.clearcoat&&n.setDefine(`CLEARCOAT`,1),n.surface=`
	let base = in.color.rgb;
	var rough = in.vs.vAux.x;
	let metal = in.vs.vAux.y;
	let pat = in.vs.vAux.z;
	let P = in.P;
	let lp = in.vs.vLocal;
	var col = base;
	var h = 0.0;
	if ( ( pat > 0.5 && pat < 1.5 ) || pat > 5.5 ) {
		// weathered, sun-bleached timber: grain along the board (local y, x or z), silvery on top,
		// dark in the cracks, grime low down
		var q = lp.xzy;
		if ( pat > 6.5 ) { q = lp.xyz; } else if ( pat > 5.5 ) { q = lp.yzx; }
		let grain = gpFbm( vec3f( q.x * 40.0, q.y * 40.0, q.z * 1.6 ) );
		let rings = sin( ( q.x * 23.0 + q.y * 17.0 + grain * 6.0 ) * 3.0 ) * 0.5 + 0.5;
		let blotch = gpFbm( P * 1.3 );
		col = base * mix( 0.72, 1.12, grain ) * mix( 0.9, 1.05, rings );
		col = mix( col, vec3f( dot( col, vec3f( 0.33 ) ) * 1.05 ), 0.35 * smoothstep( 0.2, 0.9, in.N.y ) );
		col *= mix( 1.0, 0.72, smoothstep( 0.55, 0.8, blotch ) );
		col *= mix( 0.75, 1.0, smoothstep( 0.0, 0.6, P.y - frame.seaLevel ) );
		let crack = smoothstep( 0.62, 0.7, gpNoise( vec3f( q.x * 90.0, q.y * 90.0, q.z * 3.0 ) ) );
		col *= 1.0 - crack * 0.5;
		h = grain * 0.0015 - crack * 0.0012;
		rough = clamp( rough + ( grain - 0.5 ) * 0.1, 0.6, 1.0 );
	} else if ( pat > 1.5 && pat < 2.5 ) {
		// canvas / cotton: weave, fading and grime
		let weave = sin( lp.x * 900.0 ) * sin( lp.y * 900.0 + lp.z * 900.0 ) * ( 1.0 - smoothstep( 0.002, 0.006, fwidth( lp.x + lp.y ) ) );
		let fade = gpFbm( P * 2.5 );
		col = base * mix( 0.8, 1.08, fade ) * ( 1.0 + weave * 0.04 );
		h = weave * 0.0003 + fade * 0.002;
	} else if ( pat > 2.5 && pat < 3.5 ) {
		// weathered skin: blotchy, a little ruddy
		let b = gpFbm( lp * 22.0 );
		col = base * mix( 0.85, 1.1, b ) * vec3f( 1.0, mix( 0.94, 1.0, b ), mix( 0.92, 1.0, b ) );
		rough = 0.55;
		h = b * 0.0008;
	} else if ( pat > 3.5 && pat < 4.5 ) {
		// cork grip: speckled
		let s = gpNoise( lp * 700.0 );
		col = base * mix( 0.7, 1.1, s );
		h = s * 0.0004;
	} else if ( pat > 4.5 && pat < 5.5 ) {
		// painted metal, rust at the edges and streaking down
		let r = smoothstep( 0.55, 0.75, gpFbm( P * vec3f( 3.0, 0.8, 3.0 ) ) );
		col = mix( base, vec3f( 0.23, 0.1, 0.04 ), r * 0.8 );
		rough = mix( rough, 0.85, r );
	} else if ( pat > 7.5 ) {
		// fishing tackle, in the part's local frame (+Y along the rod / reel axis)
		let ang = atan2( lp.x, lp.z );
		if ( pat < 8.5 ) {
			// carbon blank: fine woven / wrapped scrim under a glossy clear coat, faded out where the
			// weave is below a pixel
			let u = ang * 18.0; let w = lp.y * 700.0;
			let aa = 1.0 - smoothstep( 0.3, 1.2, fwidth( w ) );
			let weave = sin( u + w ) * sin( u - w );
			col = base * ( 1.0 + weave * 0.09 * aa ) * mix( 0.94, 1.04, gpNoise( vec3f( 0.0, lp.y * 3.0, 0.0 ) ) );
			h = weave * 0.00004 * aa;
			s.clearcoat = 1.0; s.clearcoatRoughness = 0.05;
		} else if ( pat < 9.5 ) {
			// nylon thread wraps sealed in epoxy: tight turns around the blank, a little uneven
			let w = lp.y * 3200.0;
			let aa = 1.0 - smoothstep( 0.3, 1.2, fwidth( w ) );
			let turns = sin( w + ang * 0.16 ) * aa;
			col = base * ( 1.0 + turns * 0.12 ) * mix( 0.92, 1.06, gpNoise( lp * 300.0 ) );
			h = turns * 0.00003;
			s.clearcoat = 1.0; s.clearcoatRoughness = 0.04;
		} else if ( pat < 10.5 ) {
			// EVA foam: closed-cell pores, darker and smoother where the hand holds it, grime
			let pore = smoothstep( 0.72, 0.9, gpNoise( lp * 2600.0 ) );
			let grime = gpFbm( lp * 60.0 );
			col = base * ( 1.0 - pore * 0.35 ) * mix( 0.85, 1.08, grime );
			rough = clamp( rough - grime * 0.12, 0.55, 1.0 );
			h = - pore * 0.0002;
		} else if ( pat < 11.5 ) {
			// braided line wound on the spool: fine crossing turns
			let w = lp.y * 1500.0; let u = ang * 60.0;
			let aa = 1.0 - smoothstep( 0.3, 1.2, fwidth( w ) );
			let b = sin( u + w ) * 0.5 + 0.5;
			col = base * mix( 0.8, 1.08, b * aa + 0.5 * ( 1.0 - aa ) );
			h = b * 0.00006 * aa;
		} else if ( pat < 12.5 ) {
			// machined / anodised metal: circumferential lathe marks, slightly uneven sheen
			let w = length( lp.xz ) * 5000.0 + lp.y * 800.0;
			let aa = 1.0 - smoothstep( 0.3, 1.2, fwidth( w ) );
			let m = sin( w ) * aa;
			col = base * ( 1.0 + m * 0.03 );
			rough = clamp( rough + m * 0.05 + ( gpNoise( lp * 150.0 ) - 0.5 ) * 0.06, 0.12, 0.9 );
		} else if ( pat < 13.5 ) {
			// knurled metal (lock nut): a diamond grip pattern in the relief
			let u = ang * 24.0; let w = lp.y * 900.0;
			let aa = 1.0 - smoothstep( 0.3, 1.2, fwidth( w ) );
			let k = abs( sin( u + w ) ) * abs( sin( u - w ) );
			col = base * ( 0.85 + k * 0.25 * aa );
			h = k * 0.00012 * aa;
		} else {
			// rubber: matte, a few scuffs
			let sc = gpFbm( lp * 250.0 );
			col = base * mix( 0.9, 1.15, sc );
			rough = clamp( rough + ( sc - 0.5 ) * 0.2, 0.6, 1.0 );
		}
	}
	s.albedo = col;
	s.roughness = rough;
	s.metalness = metal;
	if ( h != 0.0 ) { s.normal = gpBump( P, s.normal, h ); }
`,n}function Iu(e){let t=Oa({color:14212576,roughness:.35,side:`double`,uniforms:{lineA:[`vec3f`,new k],lineB:[`vec3f`,new k],lineCtl:[`vec3f`,new k],lineShow:[`f32`,0]},attributes:{aLine:`vec2f`},vertex:`
	let t = v.aLine.x;
	let side = v.aLine.y;
	let a = mat.lineA; let b = mat.lineB; let c = mat.lineCtl;
	let P = ( 1.0 - t ) * ( 1.0 - t ) * a + 2.0 * ( 1.0 - t ) * t * c + t * t * b;
	let T = normalize( 2.0 * ( 1.0 - t ) * ( c - a ) + 2.0 * t * ( b - c ) + vec3f( 1e-6, 0.0, 0.0 ) );
	let toCam = frame.cameraPos - P;
	let dist = length( toCam );
	let W = normalize( cross( T, toCam ) + vec3f( 0.0, 1e-6, 0.0 ) );
	// about a pixel wide at any distance (TAA resolves the sub-pixel coverage)
	let w = max( 0.0006, dist * 0.0006 ) * mat.lineShow;
	v.useWorld = true;
	v.worldPos = P + W * side * w;
	v.prevWorldPos = v.worldPos;
	v.worldNormal = normalize( toCam );
`});return t.name=`fishingLine`,t.receiveShadows=!0,t}var Lu=2.13,Ru=.535,zu=-.092,Bu=.327,Vu=.403,Hu=5.2,Uu=.8,Wu=48,Gu=9.81,Ku=[[.86,.0125,.068],[1.1,.0085,.046],[1.31,.0058,.031],[1.49,.0045,.023],[1.65,.004,.0195],[1.8,.0036,.0165],[1.93,.0034,.0145],[2.035,.0032,.0125]],qu=e=>T.lerp(.0074,.0011,T.clamp((e-Ru)/1.5949999999999998,0,1)**.85),Ju=e=>T.lerp(3.4,1.7,T.clamp(e,0,1));function Yu(e,t,n,r){let i=T.clamp((e-Ru)/1.5949999999999998,0,1),a=t*Lu*i**+n;return r.lat=a,r.drop=.5*a*a/(e-Ru+.06),r}var Xu={lat:0,drop:0},Zu=new j;new D;var Qu=new k,$u=new k,ed=new k,td=new k,nd=new k,rd=new k,id=new k(0,1,0),ad=new k,od={stowed:{elev:-.9,side:.35,hand:[.3,-.62,-.25]},idle:{elev:.46,side:.22,hand:[.15,-.05,-.45]},windup:{elev:2,side:.12,hand:[.22,-.08,-.2]},flick:{elev:.16,side:.14,hand:[.18,-.12,-.55]},follow:{elev:.24,side:.02,hand:[.17,-.1,-.56]},floating:{elev:.4,side:.18,hand:[.15,-.06,-.46]},fighting:{elev:.9,side:.12,hand:[.14,-.03,-.43]},landing:{elev:.85,side:.3,hand:[.16,-.08,-.46]}},sd=class{constructor({scene:e,camera:t,query:n,terrain:r,audio:i=null}){this.camera=t,this.query=n,this.terrain=r,this.audio=i,this.slot=n.allocate(`bobber`,1),this.state=`stowed`,this.equipped=!1,this.power=0,this.castM=22,this.reelSpeed=1.1,this.t=0,this.pose={elev:od.stowed.elev,side:od.stowed.side,hand:new k(...od.stowed.hand)},this.bend=0,this.bendDir=new k(0,0,-1),this.bobber=new k,this.bobberVel=new k,this.dip=0,this.waterY=0,this.depth=0,this.lineOut=0,this.slack=1,this.fishPos=new k,this._wander=0,this.onLand=null,this.tip=new k,this.bendVel=0,this.load=0,this.rotor=0,this.crank=0,this.spoolAng=0,this.spoolOsc=0,this.bail=0,this.bailTarget=0,this.crankRate=0,this.lineFill=1,this._lastOut=0;let a=e=>e.toFixed(4);this.rodMat=Fu(`fishingRod`,{clearcoat:!0,uniforms:{rodBend:[`vec4f`,new A],rodShape:[`vec4f`,new A(3,0,0,0)],reelAnim:[`vec4f`,new A],reelAnim2:[`vec4f`,new A(0,1,0,0)]},vertex:`
	{
		var P = v.position;
		var Nn = v.normal;
		let part = v.aux.w;
		let axisC = vec3f( 0.0, 0.0, ${a(zu)} );
		if ( part > 0.5 ) {
			if ( part < 2.5 ) {
				if ( part > 1.5 ) {
					// the bail flips back about the line through its two pivots
					let a = - mat.reelAnim.y * 1.95;
					let c = vec3f( 0.0, ${a(Vu)}, ${a(zu)} );
					let ca = cos( a ); let sa = sin( a );
					let q = P - c;
					P = c + vec3f( q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca );
					Nn = vec3f( Nn.x, Nn.y * ca - Nn.z * sa, Nn.y * sa + Nn.z * ca );
				}
				// rotor (and the bail on it) turn about the reel axis
				let a = mat.reelAnim.x;
				let ca = cos( a ); let sa = sin( a );
				let q = P - axisC;
				P = vec3f( q.x * ca + q.z * sa, P.y, - q.x * sa + q.z * ca ) + vec3f( 0.0, 0.0, axisC.z );
				Nn = vec3f( Nn.x * ca + Nn.z * sa, Nn.y, - Nn.x * sa + Nn.z * ca );
			} else if ( part < 3.5 ) {
				// crank handle about its shaft (along x)
				let a = mat.reelAnim.z;
				let c = vec3f( 0.0, ${a(Bu)}, ${a(zu)} );
				let ca = cos( a ); let sa = sin( a );
				let q = P - c;
				P = c + vec3f( q.x, q.y * ca - q.z * sa, q.y * sa + q.z * ca );
				Nn = vec3f( Nn.x, Nn.y * ca - Nn.z * sa, Nn.y * sa + Nn.z * ca );
			} else {
				// spool: in and out with the crank, turning back when the drag slips; the braid on it
				// shrinks as line goes out
				var q = P - axisC;
				if ( part > 4.5 ) {
					let r = length( q.xz );
					let r2 = mix( 0.0205, r, mat.reelAnim2.y );
					q = vec3f( q.x * r2 / max( r, 1e-5 ), q.y, q.z * r2 / max( r, 1e-5 ) );
				}
				let a = mat.reelAnim.w;
				let ca = cos( a ); let sa = sin( a );
				P = vec3f( q.x * ca + q.z * sa, P.y + mat.reelAnim2.x, - q.x * sa + q.z * ca ) + vec3f( 0.0, 0.0, axisC.z );
				Nn = vec3f( Nn.x * ca + Nn.z * sa, Nn.y, - Nn.x * sa + Nn.z * ca );
			}
		}
		// the blank bends toward the line (fast action: rodShape.x = exponent of the deflection)
		let span = ${a(1.5949999999999998)};
		let s = clamp( ( P.y - ${a(Ru)} ) / span, 0.0, 1.0 );
		let p = mat.rodShape.x;
		let lat = mat.rodBend.w * ${a(Lu)} * pow( s, p );
		let slope = mat.rodBend.w * ${a(Lu)} * p * pow( max( s, 1e-4 ), p - 1.0 ) / span;
		let drop = 0.5 * lat * lat / ( max( P.y - ${a(Ru)}, 0.0 ) + 0.06 );
		P = P + mat.rodBend.xyz * lat - vec3f( 0.0, drop, 0.0 );
		Nn = normalize( Nn - vec3f( 0.0, slope * dot( Nn, mat.rodBend.xyz ), 0.0 ) );
		v.position = P;
		v.normal = Nn;
	}
`}),this.rodMesh=new cn(cd(),this.rodMat),this.rodMesh.name=`FishingRod`,this.rodMesh.frustumCulled=!1,this.rodMesh.castShadow=!1,this.rodMesh.matrixAutoUpdate=!1,this.rodMesh.visible=!1,this.bobberMat=Fu(`bobber`),this.bobberMesh=new cn(ld(),this.bobberMat),this.bobberMesh.name=`Bobber`,this.bobberMesh.frustumCulled=!1,this.bobberMesh.castShadow=!1,this.bobberMesh.visible=!1,this.lineMat=Iu(Wu),this.lineMesh=new cn(ud(Wu),this.lineMat),this.lineMesh.name=`FishingLine`,this.lineMesh.frustumCulled=!1,this.lineMesh.castShadow=!1,this.lineMesh.visible=!1,e.add(this.rodMesh,this.bobberMesh,this.lineMesh)}setGear({castM:e,reelSpeed:t}){this.castM=e,this.reelSpeed=t}equip(e){this.equipped=e,e&&this.state===`stowed`&&this.setState(`idle`),e&&this.audio&&this.audio.rodReady&&this.audio.rodReady(),e||this.setState(`stowed`)}setState(e){this.state=e,this.t=0}get lineInWater(){return this.state===`floating`||this.state===`fighting`||this.state===`retrieving`||this.state===`flying`||this.state===`landing`}startWindup(){return this.state===`idle`&&(this.setState(`windup`),this.power=0,!0)}release(){return this.state===`windup`&&(this.setState(`flick`),!0)}retrieve(){(this.state===`floating`||this.state===`flying`)&&this.setState(`retrieving`)}hook(){return this.state===`floating`&&(this.setState(`fighting`),this.fishPos.copy(this.bobber),!0)}land(){this.setState(`landing`),this._landFrom=this.bobber.clone()}endFight(){this.setState(this.lineOut>3?`retrieving`:`idle`)}update(e,{visible:t,fight:n=null}){this.t+=e;let r=this.camera,i=rd.copy(this.tip);this.state===`windup`&&(this.power=Math.min(1,this.power+e/1.1));let a=od[this.state]||od.idle;this.state===`flying`&&(a=od.follow),this.state===`retrieving`&&(a=od.floating),this.state===`flick`&&this.t<.06&&(a=od.windup);let o=this.state===`flick`?28:this.state===`windup`?7:5,s=1-Math.exp(-o*e),c=this.pose;c.elev+=(a.elev-c.elev)*s,c.side+=(a.side-c.side)*s,c.hand.x+=(a.hand[0]-c.hand.x)*s,c.hand.y+=(a.hand[1]-c.hand.y)*s,c.hand.z+=(a.hand[2]-c.hand.z)*s;let l=c.elev,u=c.side;this.state===`fighting`&&n&&(l+=-.35*n.surge+.12*Math.sin(this.t*2.3),u+=.12*Math.sin(this.t*1.1+n.surge*2)),l+=Math.sin(this.t*1.3)*.012+Math.sin(this.crank)*.006*Math.min(1,this.crankRate),u+=Math.sin(this.t*.9+1.7)*.01,td.set(0,0,-1).applyAxisAngle(ed.set(1,0,0),l).applyAxisAngle(id,u).normalize(),nd.set(0,1,0).addScaledVector(td,-td.y).normalize(),ed.crossVectors(td,nd).normalize(),Zu.makeBasis(ed,td,nd).setPosition(ad.copy(c.hand).addScaledVector(td,-.405)),r.updateMatrixWorld(),this.rodMesh.matrix.multiplyMatrices(r.matrixWorld,Zu),this.rodMesh.matrixWorldNeedsUpdate=!0,this.rodMesh.visible=t&&(this.equipped||c.elev>od.stowed.elev+.1);let d=0,f=.15;this.state===`fighting`&&n?(d=.06+.3*Math.min(n.tension,1.1)+.05*n.surge,f=Math.min(1,n.tension*1.1)):this.state===`retrieving`?d=.035:this.state===`windup`?d=.02+.03*this.power:this.state===`flick`?(d=this.t<.09?-.2*(.4+this.power):0,f=.55):this.state===`floating`?d=.012+this.dip*.07:this.state===`landing`&&(d=.14,f=.5),this.bendVel+=((d-this.bend)*250-this.bendVel*8)*e,this.bend+=this.bendVel*e,this.load+=(f-this.load)*(1-Math.exp(-e*6)),this.lineInWater&&this.state!==`flying`?(Qu.copy(this.bobber).applyMatrix4(Zu.copy(this.rodMesh.matrix).invert()).setY(0),Qu.lengthSq()>1e-6&&this.bendDir.lerp(Qu.normalize(),1-Math.exp(-e*10)).normalize()):this.bendDir.lerp($u.set(0,0,-1),1-Math.exp(-e*10)).normalize();let p=Ju(this.load);this.rodMat.uniforms.rodBend.value.set(this.bendDir.x,0,this.bendDir.z,this.bend),this.rodMat.uniforms.rodShape.value.set(p,0,0,0),Yu(Lu,this.bend,p,Xu),this.tip.set(this.bendDir.x*Xu.lat,Lu-Xu.drop,this.bendDir.z*Xu.lat).applyMatrix4(this.rodMesh.matrix),this.bailTarget=+(this.state===`windup`||this.state===`flick`||this.state===`flying`),this.bailTarget!==this._bailSnd&&(this._bailSnd!==void 0&&this.audio&&this.audio.bail&&this.audio.bail(this.bailTarget===1),this._bailSnd=this.bailTarget);let m=this.bailTarget>this.bail?6:16;this.bail+=Math.sign(this.bailTarget-this.bail)*Math.min(Math.abs(this.bailTarget-this.bail),m*e);let h=this.state===`fighting`&&n?n.distance:this.lineOut,g=this.lineInWater&&e>0?h-this._lastOut:0;this._lastOut=h;let _=0;(this.state===`fighting`||this.state===`retrieving`||this.state===`landing`)&&e>0&&(g<0?_=Math.min(1.6,-g/e/Uu):this.state===`fighting`&&(this.spoolAng-=Math.min(g,.5)/.023),this.state===`landing`&&(_=this.t<.5?1.2:0)),this.crankRate+=(_-this.crankRate)*(1-Math.exp(-e*10));let v=this.crankRate*Math.PI*2*e;if(this.crank+=v,this.rotor+=Math.min(v*Hu,3.1*Math.PI*2*e),this.spoolOsc=Math.sin(this.crank*.5)*.0035,this.lineFill=1-Math.min(1,this.lineOut/220)*.5,this.rodMat.uniforms.reelAnim.value.set(this.rotor,this.bail,this.crank,this.spoolAng),this.audio&&this.audio.rodLoop&&this.audio.rodLoop(this.crankRate,this.state===`fighting`&&g>0&&e>0?g/e:0,this.state===`fighting`&&n?n.tension:0),this.rodMat.uniforms.reelAnim2.value.set(this.spoolOsc,this.lineFill,0,0),this.state===`flick`&&this.t>.09){let e=7+13*this.power*(this.castM/22)**.5,t=r.getWorldDirection(Qu),n=Math.max(Math.hypot(t.x,t.z),.001),i=this.castM*(.35+.65*this.power),a=r.position.x+t.x/n*i-this.tip.x,o=r.position.z+t.z/n*i-this.tip.z,s=Math.max(Math.hypot(a,o),.001);t.set(a/s*n,Math.max(t.y,-.2)+.35,o/s*n).normalize(),this.bobber.copy(this.tip),this.bobberVel.copy(t).multiplyScalar(e),this.setState(`flying`),this.audio&&this.audio.whoosh&&this.audio.whoosh(this.power),this.audio&&this.audio.lineOut&&this.audio.lineOut(this.power)}if(this.query.setPoint(this.slot,this.bobber.x,this.bobber.z),this.query.cpuValid){let e=this.query.cpu[this.slot*4],t=this.query.cpu[this.slot*4+3];Number.isFinite(e)&&(this.waterY=e),Number.isFinite(t)&&(this.depth=Math.max(0,e-t))}let y=this.terrain.heightAt(this.bobber.x,this.bobber.z);if(this.state===`flying`){this.bobberVel.y-=Gu*e,this.bobberVel.multiplyScalar(Math.exp(-e*.25)),this.bobber.addScaledVector(this.bobberVel,e),Math.hypot(this.bobber.x-this.tip.x,this.bobber.z-this.tip.z)>this.castM&&(this.bobberVel.x*=.5,this.bobberVel.z*=.5);let t=Math.max(this.waterY,y);if(this.bobber.y<=t){this.bobber.y=t;let e=this.waterY>y+.05;this.setState(e?`floating`:`retrieving`),this.bobberVel.set(0,0,0),e&&this.audio&&this.audio.plop&&this.audio.plop(this.bobber),this.onLand&&this.onLand(e?`water`:`ground`)}}else if(this.state===`floating`){let t=Math.sin(this.t*2.1)*.008,n=this.waterY+.012+t-this.dip*.09;this.bobber.y+=(n-this.bobber.y)*(1-Math.exp(-e*12))}else if(this.state===`fighting`&&n){this._wander+=e*(.4+n.surge*1.5),Qu.copy(this.fishPos).sub(this.tip).setY(0);let t=Qu.length()||1;Qu.multiplyScalar(1/t);let r=ed.set(-Qu.z,0,Qu.x).multiplyScalar(Math.sin(this._wander)*.9*e*(1+n.surge)),i=Math.max(1,n.distance);this.fishPos.set(this.tip.x+Qu.x*i,0,this.tip.z+Qu.z*i).add(r),this.bobber.x+=(this.fishPos.x-this.bobber.x)*(1-Math.exp(-e*6)),this.bobber.z+=(this.fishPos.z-this.bobber.z)*(1-Math.exp(-e*6)),this.bobber.y+=(this.waterY-.05-.2*n.surge-this.bobber.y)*(1-Math.exp(-e*8))}else if(this.state===`landing`){let e=Math.min(1,this.t/.6),t=e*e*(3-2*e),n=r.getWorldDirection(ed).setY(0).normalize();Qu.copy(r.position).addScaledVector(n,1.25).add(ad.set(-n.z,0,n.x).multiplyScalar(.15)),Qu.y+=.12,this.bobber.lerpVectors(this._landFrom||this.bobber,Qu,t),this.bobber.y+=Math.sin(t*Math.PI)*.8}else if(this.state===`retrieving`){Qu.copy(this.tip).sub(this.bobber).setY(0);let t=Qu.length(),n=Math.min(t,(3+this.reelSpeed*3)*e);t>.001&&this.bobber.addScaledVector(Qu.multiplyScalar(1/t),n),this.bobber.y+=(Math.max(this.waterY+.02,y)-this.bobber.y)*(1-Math.exp(-e*10)),t<2.2&&this.setState(`idle`)}let b=this.lineInWater;this.lineOut=b?this.tip.distanceTo(this.bobber):0;let x=this.lineMat.uniforms;x.lineA.value.copy(this.tip),x.lineB.value.copy(this.bobber);let S=this.state===`fighting`?Math.min(1,(n?n.tension:0)*1.5):this.state===`retrieving`?.6:0,C=this.lineOut*(this.state===`flying`?.03:.07)*(1-S)+.02;x.lineCtl.value.copy(this.tip).lerp(this.bobber,.5).y-=C,this.state===`flying`&&x.lineCtl.value.addScaledVector(Qu.copy(this.tip).sub(i),-2),x.lineShow.value=1,this.lineMesh.visible=t&&b,this.bobberMesh.visible=t&&b&&this.state!==`landing`,this.bobberMesh.position.copy(this.bobber);let ee=this.bobber.distanceTo(r.position);this.bobberMesh.scale.setScalar(Math.max(1,ee/7)),this.bobberMesh.rotation.set(this.dip*.4,0,0)}};function cd(){let e=Lu,t=[],n=(e,t,n,r=0,i=0,a=0,o=1,s=o,c=o)=>V(e,t,n,r,i,a,o,s,c),r=(e,n)=>t.push(ns(e,n)),i=(e,t,n)=>new k(e,t,n),a={color:1382686,rough:.42,metal:.15,pattern:Q.carbon},o={color:789776,rough:.35,metal:0,pattern:Q.thread},s={color:9071146,rough:.3,metal:.4,pattern:Q.thread},c={color:2763565,rough:.82,metal:0,pattern:Q.eva},l={color:1381653,rough:.8,metal:0,pattern:Q.rubber},u={color:2961460,rough:.32,metal:.85,pattern:Q.machined},d={color:1842721,rough:.45,metal:.2,pattern:Q.plain},f={color:3816770,rough:.35,metal:.9,pattern:Q.knurl},p={color:2763823,rough:.25,metal:1,pattern:Q.machined},m={color:5593438,rough:.12,metal:.3,pattern:Q.plain},h={color:12041408,rough:.16,metal:1,pattern:Q.machined},g={color:11046234,rough:.24,metal:1,pattern:Q.machined},_={color:1118740,rough:.4,metal:.3,pattern:Q.plain},v={color:8362586,rough:.7,metal:0,pattern:Q.braid};r(K([[0,0],[.012,.001],[.0152,.006],[.0156,.016],[.0149,.022]],24),l),r(K([[.0147,.022],[.0151,.07],[.0152,.13],[.0144,.2],[.0131,.248]],24),c),r(K([[.0128,.248],[.0128,.252],[.0098,.256]],20),g),r(W(.0086,.009,.074,16),{...a,matrix:n(0,.293,0)}),r(W(.0093,.0093,.006,16),{...s,matrix:n(0,.305,0)}),r(W(.0128,.0128,.024,24),{...f,matrix:n(0,.342,0)}),r(K([[.0105,.354],[.0118,.358],[.0121,.372],[.0112,.38]],20),u),r(W(.0104,.0104,.056,20),{...d,matrix:n(0,.405,0)}),r(K([[.0112,.43],[.0121,.438],[.0118,.448],[.0102,.452]],20),u),r(K([[.0112,.452],[.0118,.462],[.0112,.5],[.0095,.53]],20),c),r(K([[.0095,.53],[.0095,.533],[.0078,.536]],16),g);{let e=[];for(let t=0;t<=70;t++){let n=T.lerp(Ru,2.126,t/70);e.push([qu(n),n])}r(K(e,12),a)}r(W(qu(.6)+4e-4,qu(.56)+4e-4,.05,12),{...o,matrix:n(0,.585,0)}),r(W(qu(.61)+6e-4,qu(.61)+6e-4,.003,12),{...s,matrix:n(0,.612,0)}),r(os(.0035,6e-4,5,14,Math.PI),{...h,matrix:n(0,.572,-qu(.572)-5e-4,0,Math.PI/2,Math.PI/2)}),r(W(qu(.572)+5e-4,qu(.572)+5e-4,.012,10),{...o,matrix:n(0,.572,0)});for(let e=0;e<Ku.length;e++){let[t,a,c]=Ku[e],l=qu(t),u=-c,d=a+Math.max(.0011,a*.16),f=Math.max(6e-4,a*.07);r(os(d,f*1.3,6,22),{...p,matrix:n(0,t,u,Math.PI/2,0,0)}),r(os(a+f*.6,f*.9,6,22),{...m,matrix:n(0,t,u,Math.PI/2,0,0)});let h=Math.max(.012,c*.55),g=t-h*.7;for(let e of[-1,1]){let n=i(e*d*.72,t-5e-4,u+d*.69);r(G(i(0,g,-l-8e-4),n,Math.max(7e-4,a*.09),5,Math.max(5e-4,a*.07)),p)}r(U(.0035,h,.0012,5e-4,1),{...p,matrix:n(0,g,-l-6e-4)}),r(W(qu(g+h*.6)+7e-4,qu(g-h*.6)+7e-4,h*1.25,10),{...o,matrix:n(0,g,0)}),r(W(qu(g+h*.64)+85e-5,qu(g+h*.64)+85e-5,.0016,10),{...s,matrix:n(0,g+h*.64,0)})}r(W(.0014,.0016,.012,8),{...p,matrix:n(0,2.124,0)}),r(os(.0029,7e-4,6,16),{...p,matrix:n(0,e,-.004,Math.PI/2,0,0)}),r(os(.0023,5e-4,6,16),{...m,matrix:n(0,e,-.004,Math.PI/2,0,0)});{let t=[i(0,.425,-.07)];for(let[e,,n]of Ku)t.push(i(0,e,-n+5e-4));t.push(i(0,e,-.004));let n={color:10465406,rough:.6,metal:0};for(let e=0;e<t.length-1;e++)r(G(t[e],t[e+1],28e-5,3),n)}let y=zu;r(U(.011,.062,.004,.0015,2),{...u,matrix:n(0,.405,-.0118)}),r(U(.0072,.02,.08,.0032,3),{...u,matrix:n(0,.377,-.045,-.675,0,0)}),r(U(.0082,.03,.012,.004,3),{...u,matrix:n(0,.352,-.072,-.35,0,0)}),r(K([[0,.279],[.006,.28],[.0125,.286],[.0185,.298],[.0225,.314],[.0238,.33],[.0228,.342],[.0198,.35],[.018,.352]],32),{...u,matrix:n(0,0,y,0,0,0,.82,1,1)});for(let e of[-1,1])r(W(.0142,.0148,.0022,28),{..._,matrix:n(e*.0188,Bu,y,0,0,Math.PI/2)}),r(os(.0145,7e-4,6,32),{...g,matrix:n(e*.0197,Bu,y,0,Math.PI/2,0)});r(W(.0068,.0085,.011,18),{...u,matrix:n(-.025,Bu,y,0,0,Math.PI/2)}),r(W(.0045,.0045,.004,12),{...g,matrix:n(.021,Bu,y,0,0,Math.PI/2)}),r(K([[.018,.348],[.0205,.353],[.0208,.357]],28),{...g,matrix:n(0,0,y)});let b={..._,anim:1};r(K([[.006,.356],[.017,.358],[.0235,.362],[.0268,.37],[.0275,.381],[.0262,.386]],32),{...b,matrix:n(0,0,y)}),r(K([[.0262,.386],[.0248,.3865]],32),{...g,anim:1,matrix:n(0,0,y)});for(let e of[-1,1])r(U(.0065,.044,.013,.002,2),{...b,matrix:n(e*.0285,.382,y)}),r(U(.003,.012,.008,.001,1),{...h,anim:2,matrix:n(e*.0322,Vu,y)});{let e=[];for(let t=0;t<=16;t++){let n=Math.PI*t/16;e.push(i(.0322*Math.cos(n),Vu+.006*Math.sin(n),y-.0322*Math.sin(n)))}r(ss(e,.0011,40,6),{...h,anim:2}),r(W(.0032,.0032,.006,12),{...g,anim:2,matrix:n(.0302,.4045,-.0955,Math.PI/2,0,0)})}let x=e=>({...e,anim:4,matrix:n(0,0,y)});r(K([[.0282,.375],[.0288,.381],[.0285,.388],[.0252,.392],[.0238,.393]],36),x(g)),r(K([[.0236,.3925],[.0238,.395],[.0238,.41],[.0236,.4125]],36),{...v,anim:5,matrix:n(0,0,y)}),r(K([[.0205,.3922],[.0205,.4128]],24),x(g)),r(K([[.0236,.4125],[.0262,.4135],[.0266,.4155],[.0235,.418],[.016,.4195],[.012,.42]],36),x(g)),r(K([[.012,.42],[.0125,.422],[.0126,.431],[.0118,.434],[.009,.4355],[0,.436]],24),x({..._,pattern:Q.knurl}));let S=(e,t)=>({...e,anim:3,matrix:t});return r(W(.0052,.0052,.008,12),S(u,n(-.0315,Bu,y,0,0,Math.PI/2))),r(U(.0038,.058,.0075,.0018,2),S(g,n(-.036,.301,y))),r(W(.0026,.0026,.01,8),S(h,n(-.042,.275,y,0,0,Math.PI/2))),r(K([[.003,0],[.0062,.0015],[.0071,.007],[.0068,.018],[.0048,.0225],[0,.0235]],16),S({...l,color:1908256},n(-.046,.275,y,0,0,Math.PI/2))),is(t)}function ld(){let e=[];return e.push(ns(as(.028,16,8,0,Math.PI*2,0,Math.PI/2),{color:13116956,rough:.35})),e.push(ns(as(.028,16,8,0,Math.PI*2,Math.PI/2,Math.PI/2),{color:15657696,rough:.35})),e.push(ns(W(.004,.004,.07,6),{color:14275784,rough:.5,matrix:V(0,.055,0)})),e.push(ns(W(.0035,.0045,.03,6),{color:16765952,rough:.4,matrix:V(0,.1,0)})),is(e)}function ud(e){let t=new Float32Array((e+1)*2*3),n=new Float32Array((e+1)*2*2),r=[];for(let t=0;t<=e;t++){for(let r=0;r<2;r++){let i=t*2+r;n[i*2]=t/e,n[i*2+1]=r?1:-1}if(t<e){let e=t*2;r.push(e,e+1,e+2,e+1,e+3,e+2)}}let i=new N;return i.setAttribute(`position`,new M(t,3)),i.setAttribute(`aLine`,new M(n,2)),i.setIndex(r),i}var dd=class{constructor({name:e,kind:t=`buyer`,position:n,yaw:r=0,radius:i=2.6,greeting:a=``,idle:o=``,material:s=null,look:c={},character:l=null}){this.name=e,this.kind=t,this.greeting=a,this.idle=o,this.radius=i,this.position=n.clone(),this.yaw=r,this.group=new Lt,this.group.name=`Vendor:`+e,this.group.position.copy(n),this.group.rotation.y=r,this.model=new Lt,this.group.add(this.model),this.material=s||Fu(`vendor`),this.figure=new cn(fd(c),this.material),this.figure.castShadow=!0,this.model.add(this.figure),this._t=Math.random()*10,this._yawOff=0,this.character=null,this.talking=!1,this._near=!1,l&&this.loadCharacter(l.url,l).catch(e=>console.warn(`Vendor: character failed to load`,e))}async loadCharacter(e,{idle:t=`idle_neutral_01`,talk:n=`gestic_talk_relaxed_01`,greet:r=`wave_01`,listen:i=null}={}){let a=await ya.create(await ua(e));for(let e of a.materials)e.underwaterLighting=`lite`;this.clips={idle:t,talk:n,greet:r,listen:i},a.play(t,{fade:.01,from:Math.random()*a.clipDuration(t)}),a.update(0),a.onClipEnd=()=>a.play(this.talking?n:t,{fade:.5}),this.character=a,this.setModel(a.group)}setModel(e){this.model.clear(),this.model.add(e),this.figure=e}inRange(e){return Math.hypot(e.x-this.position.x,e.z-this.position.z)<this.radius&&Math.abs(e.y-this.position.y)<2.5}update(e,t=null){this._t+=e;let n=0;if(t){let e=t.x-this.position.x,r=t.z-this.position.z;e*e+r*r<64&&(n=Math.atan2(e,r)-this.yaw,n=Math.atan2(Math.sin(n),Math.cos(n)),n=Math.max(-1.1,Math.min(1.1,n)))}this._yawOff+=(n-this._yawOff)*(1-Math.exp(-e*2.5));let r=this.figure;if(this.character){let n=this.character,i=this.clips,a=t?(t.x-this.position.x)**2+(t.z-this.position.z)**2:1/0;if(a>3600){n.hold();return}let o=a<(this.radius+3)**2;if(o&&!this._near&&i.greet&&!this.talking&&n.play(i.greet,{fade:.35,loop:!1}),this._near=o,n.current!==i.greet){let e=this.talking?i.talk:i.idle;n.current!==e&&n.play(e,{fade:.6})}r.rotation.y=this._yawOff,n.update(e);return}r.rotation.y=this._yawOff+Math.sin(this._t*.37)*.05,r.rotation.z=Math.sin(this._t*.23)*.02,r.scale.y=1+Math.sin(this._t*1.6)*.006}};function fd(e={}){let t=[],n=(e,n)=>t.push(ns(e,n)),r={color:e.skin??10119754,rough:.55,pattern:Q.skin},i={color:e.shirt??6126220,rough:.9,pattern:Q.cloth},a={color:e.trousers??4147772,rough:.9,pattern:Q.cloth},o={color:e.apron??14201418,rough:.45},s={color:15262416,rough:.5},c={color:e.hat??13215850,rough:.9,pattern:Q.cloth},l={color:e.hair??12104358,rough:.9},u=(e,t,n)=>new k(e,t,n);for(let e of[-1,1])n(W(.075,.068,.36,10),{...s,matrix:V(e*.1,.18,.01)}),n(W(.068,.06,.08,10),{...s,matrix:V(e*.1,.04,.05,0,0,0,1,1,1.5)}),n(W(.085,.072,.48,10),{...a,matrix:V(e*.1,.6,0)});n(U(.38,.52,.24,.08,3),{...i,matrix:V(0,1.1,-.01,.06)}),n(U(.36,.14,.22,.06,2),{...a,matrix:V(0,.86,0)}),n(H(.34,.62,.012),{...o,matrix:V(0,.86,.125,.05)}),n(H(.24,.24,.012),{...o,matrix:V(0,1.2,.132,.08)});for(let e of[-1,1])n(G(u(e*.1,1.3,.13),u(e*.12,1.36,-.1),.012,4),o);for(let e of[-1,1])n(G(u(e*.22,1.3,0),u(e*.25,1.02,.05),.055,8,.05),i),n(G(u(e*.25,1.02,.05),u(e*.2,.92,.27),.045,8,.04),r),n(as(.045,8,6),{...r,matrix:V(e*.19,.9,.31)});n(W(.055,.06,.1,10),{...r,matrix:V(0,1.41,.01)}),n(as(.108,14,10),{...r,matrix:V(0,1.55,.02,0,0,0,1,1.12,1.02)}),n(as(.02,6,5),{...r,matrix:V(0,1.54,.13,0,0,0,1,1.4,1)});for(let e of[-1,1])n(as(.025,6,5),{...r,matrix:V(e*.105,1.55,0,0,0,0,.5,1,1)});n(as(.112,12,8,0,Math.PI*2,Math.PI*.55,Math.PI*.3),{...l,matrix:V(0,1.55,.03)});for(let e of[-1,1])n(as(.012,6,4),{color:1709330,rough:.2,matrix:V(e*.04,1.58,.115)});return n(W(.1,.115,.1,16),{...c,matrix:V(0,1.7,.01)}),n(W(.26,.25,.015,24),{...c,matrix:V(0,1.655,.01,-.05)}),n(W(.118,.118,.025,16),{color:7027242,rough:.8,matrix:V(0,1.67,.01)}),is(t)}var pd={WALL:0,DECK:1,TIN:2,PAINTED:3,PROP:100,ICE:-1,SIGN:-2,CHALK:-3,PLAIN:-4,ROPE:-5,FLOAT:-6,DIAL:-7},md=[{name:`weathered_brown_planks`,size:1.8,grain:`u`},{name:`weathered_planks`,size:2,grain:`v`},{name:`worn_corrugated_iron`,size:1.8,grain:`v`},{name:`weathered_peeling_timber`,size:1.1,grain:`v`}],hd={joe:[0,0,1,.25],marta:[0,.25,.72,.5],prices:[0,.5,.5,1],dial:[.75,.5,1,1]},gd=16,_d=1.029,vd=.011,yd=`https://dgreenheck.github.io/tidewater/models/props/`;async function bd(e){if(globalThis.__assetFile)return globalThis.__assetFile(e);let t=await fetch(e);if(!t.ok)throw Error(`StallKit: `+e+` `+t.status);return t.arrayBuffer()}async function xd(e){return pa(new Uint8Array(await bd(e)),e.endsWith(`.png`)?`image/png`:`image/jpeg`)}function Sd(e,t,n){let r=t[0].width,i=t[0].height,a=new Uint8Array(r*i*4*t.length);t.forEach((t,n)=>{if(t.width!==r||t.height!==i)throw Error(`StallKit: `+e+` layer `+n+` is `+t.width+`x`+t.height);a.set(t.data,r*i*4*n)});let o=new qn({label:e,width:r,height:i,depth:t.length,dimension:`2d-array`,format:n?`rgba8unorm-srgb`:`rgba8unorm`,mips:!0,usage:[`sample`,`copyDst`],data:a});return o.getGPU(),Yi(o),o}function Cd(){let e=document.createElement(`canvas`);e.width=2048,e.height=1024;let t=e.getContext(`2d`),n=`#e8a33d`,r=(e,t)=>`${e} ${t}px "PingFang TC","Microsoft JhengHei","Noto Sans TC",sans-serif`,i=(e,r,i)=>{t.save(),t.translate(e,r),t.scale(i,1),t.fillStyle=n,t.beginPath(),t.ellipse(0,0,52,26,0,0,Math.PI*2),t.fill(),t.beginPath(),t.moveTo(44,0),t.lineTo(86,-30),t.lineTo(86,30),t.closePath(),t.fill(),t.restore()};i(90,128,1),i(1958,128,-1),t.fillStyle=`#f3e9d2`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=r(900,150),t.fillText(`老喬鮮魚攤`,1024,132),t.font=r(900,118),t.fillText(`瑪塔船用品店`,737,356),t.fillStyle=n,t.font=r(900,62),t.fillText(`餌料 · 釣具 · 燃料`,737,462),t.fillStyle=`#e8e4da`,t.textAlign=`left`,t.font=r(900,74),t.fillText(`今日收購`,56,586),t.font=r(700,54),[`紅笛鯛 ........ $18/kg`,`大豬齒魚 ...... $16/kg`,`黃尾笛鯛 ...... $12/kg`,`石鱸 $7   鰺魚 $6`,`鮪魚 / 鬼頭刀 … 問老喬`].forEach((e,n)=>t.fillText(e,56,684+n*76));let a=1792;t.fillStyle=`#efe7d6`,t.beginPath(),t.arc(a,768,238,0,Math.PI*2),t.fill(),t.strokeStyle=`#2b2b2b`,t.fillStyle=`#2b2b2b`,t.textAlign=`center`;for(let e=0;e<=50;e++){let n=Math.PI*.75+e/50*Math.PI*1.5,r=e%10==0;t.lineWidth=r?7:4,t.beginPath(),t.moveTo(a+Math.cos(n)*(238-(r?44:30)),768+Math.sin(n)*(238-(r?44:30))),t.lineTo(a+Math.cos(n)*226,768+Math.sin(n)*226),t.stroke()}t.font=r(700,56),[0,5,10,15,20,25].forEach(e=>{let n=Math.PI*.75+e/25*Math.PI*1.5;t.fillText(String(e),a+Math.cos(n)*142,768+Math.sin(n)*142+4)}),t.font=r(700,40),t.fillText(`kg`,1836,852);let o=t.getImageData(0,0,2048,1024);return{width:2048,height:1024,data:new Uint8Array(o.data.buffer)}}var wd=null;function Td(){return wd||=Ed()}async function Ed(){let e=performance.now(),t=JSON.parse(new TextDecoder().decode(await bd(yd+`props.json`))),n=await bd(yd+`props.bin`),r=new Float32Array(n,0,t.vertexCount*t.vertexFloats),i=new Uint32Array(n,t.indexByteOffset,t.indexCount),a=(e,t)=>Promise.all([`a`,`n`,`r`].map(n=>Promise.all(e.map(e=>xd(yd+t+e+`_`+n+`.jpg`))))),[o,s,c]=await Promise.all([a(md.map(e=>e.name),`s_`),a(t.layers,`p_`),Promise.resolve(Cd())]),l={info:t,verts:r,index:i,surf:{a:Sd(`stallSurfA`,o[0],!0),n:Sd(`stallSurfN`,o[1],!1),r:Sd(`stallSurfR`,o[2],!1)},prop:{a:Sd(`stallPropA`,s[0],!0),n:Sd(`stallPropN`,s[1],!1),r:Sd(`stallPropR`,s[2],!1)},signs:Sd(`stallSigns`,[c],!0)};return l.material=Od(l),l.loadMs=performance.now()-e,l}var Dd=new ar({name:`stallKit`,deps:[Pr],code:`
fn skHash( p: vec3f ) -> f32 { return fract( sin( dot( p, vec3f( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
fn skNoise( p: vec3f ) -> f32 {
	let i = floor( p ); let f = fract( p ); let u = f * f * ( 3.0 - 2.0 * f );
	let a = mix( mix( skHash( i ), skHash( i + vec3f( 1, 0, 0 ) ), u.x ), mix( skHash( i + vec3f( 0, 1, 0 ) ), skHash( i + vec3f( 1, 1, 0 ) ), u.x ), u.y );
	let b = mix( mix( skHash( i + vec3f( 0, 0, 1 ) ), skHash( i + vec3f( 1, 0, 1 ) ), u.x ), mix( skHash( i + vec3f( 0, 1, 1 ) ), skHash( i + vec3f( 1, 1, 1 ) ), u.x ), u.y );
	return mix( a, b, u.z );
}
fn skFbm( p: vec3f ) -> f32 { return skNoise( p ) * 0.55 + skNoise( p * 2.13 + 7.1 ) * 0.3 + skNoise( p * 4.7 + 3.3 ) * 0.15; }
// 2D cellular noise: ( distance to the nearest feature, to the second nearest )
fn skCells( p: vec2f ) -> vec2f {
	let i = floor( p ); let f = fract( p );
	var d1 = 8.0; var d2 = 8.0;
	for ( var y = -1; y <= 1; y++ ) {
		for ( var x = -1; x <= 1; x++ ) {
			let g = vec2f( f32( x ), f32( y ) );
			let h = vec2f( skHash( vec3f( i + g, 1.7 ) ), skHash( vec3f( i + g, 9.3 ) ) );
			let d = length( g + h - f );
			if ( d < d1 ) { d2 = d1; d1 = d; } else if ( d < d2 ) { d2 = d; }
		}
	}
	return vec2f( d1, d2 );
}
// perturbed normal from a scalar height (screen-space derivatives)
fn skBump( P: vec3f, N: vec3f, h: f32 ) -> vec3f {
	let dPdx = dpdx( P ); let dPdy = dpdy( P );
	let r1 = cross( dPdy, N ); let r2 = cross( N, dPdx );
	let det = dot( dPdx, r1 );
	let grad = sign( det ) * ( dpdx( h ) * r1 + dpdy( h ) * r2 );
	return normalize( abs( det ) * N - grad + N * 1e-12 );
}
`});function Od(e){let t=Oa({vertexColors:!0,modules:[Dd],attributes:{aLayer:`f32`,aUV2:`vec2f`},varyings:{vLayer:`f32`,vUV2:`vec2f`},textures:{skSurfA:e.surf.a,skSurfN:e.surf.n,skSurfR:e.surf.r,skPropA:e.prop.a,skPropN:e.prop.n,skPropR:e.prop.r,skSigns:e.signs},vertex:`
	o.vLayer = v.aLayer;
	o.vUV2 = v.aUV2;
`});return t.name=`stall`,t.setDefine(`CLEARCOAT`,1),t.surface=`
	let L = round( in.vs.vLayer );
	let uv = in.uv;
	let uv2 = in.vs.vUV2;
	let P = in.P;
	let N0 = s.normal;
	// tangent frame from derivatives (uniform control flow): OpenGL normal maps, image v runs down
	let dp1 = dpdx( P ); let dp2 = dpdy( P ); let duv1 = dpdx( uv ); let duv2 = dpdy( uv );
	let dp2perp = cross( dp2, N0 ); let dp1perp = cross( N0, dp1 );
	let Tt = dp2perp * duv1.x + dp1perp * duv2.x;
	let Bt = dp2perp * duv1.y + dp1perp * duv2.y;
	let tInv = inverseSqrt( max( max( dot( Tt, Tt ), dot( Bt, Bt ) ), 1e-24 ) );
	let TBN = mat3x3f( Tt * tInv, - Bt * tInv, N0 );
	let g2x = dpdx( uv2 ); let g2y = dpdy( uv2 );
	let tint = in.color.rgb;
	var alb = tint;
	var rough = 0.8;
	var metal = 0.0;
	var ao = 1.0;
	var nrm = N0;
	if ( L > -0.5 ) {
		// scanned texture set: a prop (512 px) or a tiling surface (1K)
		var a: vec4f; var n: vec4f; var r: vec4f;
		if ( L > 99.5 ) {
			let li = i32( L - 100.0 );
			a = textureSampleGrad( skPropA, smpAnisoRepeat, uv, li, duv1, duv2 );
			n = textureSampleGrad( skPropN, smpAnisoRepeat, uv, li, duv1, duv2 );
			r = textureSampleGrad( skPropR, smpAnisoRepeat, uv, li, duv1, duv2 );
		} else {
			let li = i32( L );
			a = textureSampleGrad( skSurfA, smpAnisoRepeat, uv, li, duv1, duv2 );
			n = textureSampleGrad( skSurfN, smpAnisoRepeat, uv, li, duv1, duv2 );
			r = textureSampleGrad( skSurfR, smpAnisoRepeat, uv, li, duv1, duv2 );
		}
		// the corrugated sheets are corrugated in the geometry too: keep only a little of the ribs
		let strength = select( 1.0, 0.35, abs( L - 2.0 ) < 0.5 );
		var tn = n.xyz * 2.0 - 1.0;
		tn = vec3f( tn.xy * strength, max( tn.z, 0.05 ) );
		nrm = normalize( TBN * tn );
		alb = a.rgb * tint;
		ao = r.r; rough = r.g; metal = r.b;
		// the lantern's glass (prop layer 7: wooden_lantern_01_1): sooty panes that glow warm from dusk,
		// as the village lanterns do (the stall's local light switches on over the same range, App)
		if ( abs( L - 107.0 ) < 0.5 ) {
			let lum = dot( a.rgb, vec3f( 0.3, 0.55, 0.15 ) );
			let pane = smoothstep( 0.32, 0.16, lum ); // the dark panes, not the frame rims
			let nightOn = smoothstep( 0.15, 0.75, frame.night );
			let flicker = sin( frame.time * 9.0 + P.x * 40.0 ) * sin( frame.time * 5.3 + P.z * 13.0 ) * 0.12 + 0.9;
			// lit from inside: the flame shows through the soot, brighter in the middle of each pane
			// (the soot and smudges on the glass hold part of it back: a warm, uneven glow, not a light box)
			let soot = mix( 1.0, 0.35, smoothstep( 0.05, 0.22, lum ) );
			// the flame sits ~19 cm up in the middle: a hot core behind the glass, dim toward the frame
			let q = ( uv2 - vec2f( 0.0, 0.19 ) ) / vec2f( 0.05, 0.075 );
			let core = exp( - dot( q, q ) );
			let glow = vec3f( 1.0, 0.5, 0.18 ) * 0.35 + vec3f( 1.0, 0.72, 0.4 ) * 3.0 * core;
			s.emissive = glow * flicker * nightOn * pane * soot;
			// clean glass over the soot: glossy, a little lighter than the scan by day
			alb = mix( alb, alb * 1.6 + 0.02, pane );
			rough = mix( rough, 0.12, pane );
			metal = 0.0;
		}
		// sun-bleached and salty on the upward faces of the stall timber
		if ( L < 1.5 ) {
			let up = smoothstep( 0.3, 0.95, N0.y );
			let lum = dot( alb, vec3f( 0.3, 0.55, 0.15 ) );
			alb = mix( alb, vec3f( lum * 1.25 ), 0.28 * up + 0.12 );
			rough = clamp( rough + 0.06, 0.0, 1.0 );
		}
	} else if ( L > -1.5 ) {
		// crushed ice: packed chunks with glassy facets, clear meltwater in the gaps
		let c = skCells( P.xz * 34.0 + vec2f( P.y * 11.0 ) );
		let chunk = smoothstep( 0.0, 0.55, c.y - c.x );
		let frost = skFbm( P * 90.0 );
		let hgt = chunk * 0.004 + frost * 0.0008;
		nrm = skBump( P, N0, hgt );
		alb = mix( vec3f( 0.52, 0.62, 0.66 ), vec3f( 0.86, 0.92, 0.95 ), chunk * 0.8 + frost * 0.2 );
		rough = mix( 0.03, 0.28, frost * chunk );
		s.translucency = vec3f( 0.25, 0.32, 0.35 ) * chunk;
		s.clearcoat = 1.0; s.clearcoatRoughness = 0.02;
	} else if ( L > -3.5 || ( L > -7.5 && L < -6.5 ) ) {
		// painted: a sign on peeling timber, a chalkboard, or the scale's enamel dial
		let paint = textureSampleGrad( skSigns, smpLinearClamp, uv2, 0, g2x, g2y );
		if ( L > -2.5 ) {
			let a = textureSampleGrad( skSurfA, smpAnisoRepeat, uv, 3, duv1, duv2 );
			let n = textureSampleGrad( skSurfN, smpAnisoRepeat, uv, 3, duv1, duv2 );
			let r = textureSampleGrad( skSurfR, smpAnisoRepeat, uv, 3, duv1, duv2 );
			// the board was painted over: a dark ground coat, the lettering, both chipped and sun-faded
			// chipped through where the old timber shows (its own peeling paint pattern) and at random
			let wear = skFbm( vec3f( uv2 * vec2f( 90.0, 45.0 ), 3.1 ) );
			let chips = smoothstep( 0.64, 0.74, wear + ( 0.45 - dot( a.rgb, vec3f( 0.33 ) ) ) * 0.35 );
			let ground = mix( vec3f( 0.03, 0.062, 0.068 ) * mix( 0.8, 1.15, wear ), a.rgb * tint, chips );
			let letters = paint.a * ( 1.0 - chips * 0.8 ) * mix( 0.78, 1.0, skNoise( vec3f( uv2 * 400.0, 0.0 ) ) );
			alb = mix( ground, paint.rgb * 0.82, letters );
			rough = mix( r.g, 0.62, ( 1.0 - chips ) * 0.8 );
			ao = r.r;
			var tn = n.xyz * 2.0 - 1.0;
			nrm = normalize( TBN * vec3f( tn.xy * mix( 1.0, 0.45, 1.0 - chips ), tn.z ) );
		} else if ( L > -3.5 ) {
			// slate with smeared chalk dust, the prices in chalk
			let dust = skFbm( vec3f( uv2 * vec2f( 18.0, 9.0 ), 0.0 ) );
			let chalk = paint.a * mix( 0.55, 1.0, skNoise( vec3f( uv2 * 900.0, 1.0 ) ) );
			alb = mix( vec3f( 0.028, 0.034, 0.031 ) + dust * 0.035, vec3f( 0.72, 0.72, 0.68 ), chalk );
			rough = 0.9;
		} else {
			// enamel dial face, a little crazed and yellowed
			let crazing = skNoise( vec3f( uv2 * 900.0, 2.0 ) );
			alb = mix( vec3f( 0.72, 0.68, 0.58 ), paint.rgb, paint.a ) * mix( 0.92, 1.0, crazing );
			rough = 0.22;
			s.clearcoat = 1.0; s.clearcoatRoughness = 0.06;
		}
	} else if ( L > -4.5 ) {
		// plain: colour, roughness and metalness from the vertex data; a little grime and pitting
		let g = skFbm( P * 14.0 );
		alb = tint * mix( 0.78, 1.04, g );
		rough = clamp( uv2.x + ( g - 0.5 ) * 0.2, 0.05, 1.0 );
		metal = uv2.y;
		if ( metal > 0.5 ) {
			let rust = smoothstep( 0.6, 0.8, skFbm( P * 40.0 + 3.0 ) );
			alb = mix( alb, vec3f( 0.2, 0.09, 0.04 ), rust * 0.8 );
			metal = mix( metal, 0.0, rust );
			rough = mix( rough, 0.9, rust );
		}
	} else if ( L > -5.5 ) {
		// three-strand laid rope: twisted strands, fibres, grime
		let strand = sin( ( uv.y * 3.0 + uv.x * 22.0 ) * 6.2831853 ) * 0.5 + 0.5;
		let fibre = skNoise( vec3f( uv.x * 900.0, uv.y * 40.0, 0.0 ) );
		alb = tint * mix( 0.55, 1.05, strand ) * mix( 0.85, 1.05, fibre ) * mix( 0.8, 1.0, skFbm( P * 6.0 ) );
		rough = 0.95;
		nrm = skBump( P, N0, strand * 0.0025 + fibre * 0.0003 );
	} else {
		// sun-faded painted float or fender: chalky, chipped to the white foam, streaky grime
		let fade = skFbm( P * 9.0 );
		let chip = smoothstep( 0.66, 0.74, skFbm( P * 55.0 + 2.0 ) );
		let streak = skFbm( vec3f( P.x * 30.0, P.y * 3.0, P.z * 30.0 ) );
		let chalky = mix( tint, vec3f( dot( tint, vec3f( 0.33 ) ) * 1.1 + 0.08 ), 0.3 + fade * 0.2 );
		alb = mix( chalky, vec3f( 0.78, 0.76, 0.7 ), chip ) * mix( 0.62, 1.0, smoothstep( 0.35, 0.7, streak ) );
		rough = mix( 0.55, 0.85, fade );
		nrm = skBump( P, N0, - chip * 0.0015 + fade * 0.0006 );
	}
	s.albedo = alb;
	s.roughness = rough;
	s.metalness = metal;
	s.ao = ao;
	s.normal = nrm;
`,t}new j;var kd=new _e,Ad=new k,jd=new k;function $(e,t,n,r=0,i=0,a=0,o=1){return new j().compose(new k(e,t,n),new D().setFromEuler(new he(i,r,a,`YXZ`)),new k(o,o,o))}var Md=class{constructor(e,t=1){this.assets=e,this.pos=[],this.nrm=[],this.uv=[],this.col=[],this.layer=[],this.uv2=[],this.idx=[],this.seed=t}rnd(){return this.seed=this.seed*16807%2147483647,this.seed/2147483647}jit(e){return(this.rnd()-.5)*e}_vert(e,t,n,r,i,a){return this.pos.push(e.x,e.y,e.z),this.nrm.push(t.x,t.y,t.z),this.uv.push(n[0],n[1]),this.col.push(r[0],r[1],r[2],1),this.layer.push(i),this.uv2.push(a[0],a[1]),this.pos.length/3-1}box(e,t,n,r,i={}){let a=i.layer??pd.WALL,o=i.color||[1,1,1],s=a>=0&&a<100?md[a]:{size:1,grain:`u`},c=i.off||[this.rnd(),this.rnd()],l=i.along||`x`;kd.getNormalMatrix(r);let u=[e/2,t/2,n/2],d=[`x`,`y`,`z`];for(let n=0;n<6;n++){let f=n>>1,p=n&1?-1:1,m=(f+1)%3,h=(f+2)%3,g=m,_=h,v=d.indexOf(l);(s.grain===`u`?_===v:g===v)&&(g=h,_=m);let y=new k;y.setComponent(f,p);let b=y.clone().applyMatrix3(kd).normalize(),x=this.pos.length/3;for(let[n,l]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let d=new k;d.setComponent(f,p*u[f]),d.setComponent(g,n*u[g]),d.setComponent(_,l*u[_]);let m=(d.getComponent(g)+u[g])/s.size+c[0],h=-(d.getComponent(_)+u[_])/s.size+c[1],v=i.params||[0,0];if(i.uv2Rect&&f===2&&p>0){let n=i.uv2Rect;v=[n[0]+(n[2]-n[0])*(d.x/e+.5),n[1]+(n[3]-n[1])*(.5-d.y/t)]}else i.uv2Rect&&(v=[i.uv2Rect[0]+.001,i.uv2Rect[1]+.001]);d.applyMatrix4(r),this._vert(d,b,[m,h],o,a,v)}(g-f+3)%3==1==p>0?this.idx.push(x,x+1,x+2,x,x+2,x+3):this.idx.push(x,x+2,x+1,x,x+3,x+2)}}geometry(e,t,n={}){let r=n.layer??pd.PLAIN,i=n.color||[1,1,1],a=n.params||[.6,0],o=n.uvScale||[1,1];kd.getNormalMatrix(t);let s=e.attributes.position,c=e.attributes.normal,l=e.attributes.uv,u=this.pos.length/3;for(let e=0;e<s.count;e++){Ad.fromBufferAttribute(s,e).applyMatrix4(t),jd.fromBufferAttribute(c,e).applyMatrix3(kd).normalize();let u=l?[l.getX(e)*o[0],l.getY(e)*o[1]]:[0,0],d=n.uv2FromUV;this._vert(Ad,jd,u,i,r,d&&l?[d[0]+(d[2]-d[0])*l.getX(e),d[1]+(d[3]-d[1])*(1-l.getY(e))]:a)}if(e.index)for(let t=0;t<e.index.count;t++)this.idx.push(u+e.index.getX(t));else for(let e=0;e<s.count;e++)this.idx.push(u+e)}rope(e,t=.009,n=[.62,.53,.38],r=6){let i=this.pos.length/3,a=0,o=new k,s=new k,c=new k,l=new k(0,1,0);for(let i=0;i<e.length;i++){let u=e[i],d=e[Math.max(0,i-1)],f=e[Math.min(e.length-1,i+1)];o.subVectors(f,d).normalize(),i>0&&(a+=u.distanceTo(e[i-1])),c.crossVectors(o,Math.abs(o.y)>.9?new k(1,0,0):l).normalize(),s.crossVectors(o,c);for(let e=0;e<=r;e++){let i=e/r*Math.PI*2,o=c.clone().multiplyScalar(Math.cos(i)).addScaledVector(s,Math.sin(i));this._vert(u.clone().addScaledVector(o,t),o,[a,e/r],n,pd.ROPE,[0,0])}}for(let t=0;t<e.length-1;t++)for(let e=0;e<r;e++){let n=i+t*(r+1)+e,a=n+r+1;this.idx.push(n,n+1,a,n+1,a+1,a)}}coil(e,t,n,r=.2,i=5,a=.012,o){for(let s=0;s<i;s++){let i=[],c=r-s*a*1.6+this.jit(.01);for(let r=0;r<=28;r++){let o=r/28*Math.PI*2+s*.7;i.push(new k(e+Math.cos(o)*c,t+a+s*a*1.3+Math.sin(o*3+s)*.003,n+Math.sin(o)*c))}this.rope(i,a,o)}}corrugated(e,t,n,r=0,i=[1,1,1]){let a=Math.ceil(e/1.8*gd*8);kd.getNormalMatrix(n);let o=this.pos.length/3,s=e=>{let t=e/1.8+r;return vd*Math.cos(2*Math.PI*gd*t-_d)};for(let o=0;o<=2;o++)for(let c=0;c<=a;c++){let l=-e/2+e*c/a,u=-t/2+t*o/2,d=(s(l+.001)-s(l-.001))/.002,f=new k(l,s(l),u).applyMatrix4(n),p=new k(-d,1,0).normalize().applyMatrix3(kd).normalize();this._vert(f,p,[l/1.8+r,-u/1.8],i,pd.TIN,[0,0])}for(let e=0;e<2;e++)for(let t=0;t<a;t++){let n=o+e*(a+1)+t,r=n+a+1;this.idx.push(n,r,n+1,n+1,r,r+1)}let c=this.pos.length/3;for(let e=o;e<c;e++){let t=new k(this.pos[e*3],this.pos[e*3+1],this.pos[e*3+2]),n=new k(-this.nrm[e*3],-this.nrm[e*3+1],-this.nrm[e*3+2]);this._vert(t,n,[this.uv[e*2],this.uv[e*2+1]],[.8,.8,.8],pd.TIN,[0,0])}for(let e=0;e<2;e++)for(let t=0;t<a;t++){let n=c+e*(a+1)+t,r=n+a+1;this.idx.push(n,n+1,r,n+1,r+1,r)}}ice(e,t,n,r=.018){kd.getNormalMatrix(n);let i=[];for(let e=0;e<=22;e++)for(let t=0;t<=36;t++){let n=Math.min(t,36-t,e,22-e)===0?-.4:1;i.push((this.rnd()*.7+.3*Math.sin(t*1.7+e*2.3))*r*n)}let a=this.pos.length/3;for(let r=0;r<=22;r++)for(let a=0;a<=36;a++){let o=-e/2+e*a/36,s=-t/2+t*r/22,c=(e,t)=>i[Math.min(22,Math.max(0,t))*37+Math.min(36,Math.max(0,e))],l=new k((c(a-1,r)-c(a+1,r))/(2*e/36),1,(c(a,r-1)-c(a,r+1))/(2*t/22)).normalize(),u=new k(o,c(a,r),s).applyMatrix4(n);this._vert(u,l.applyMatrix3(kd).normalize(),[o,s],[1,1,1],pd.ICE,[0,0])}for(let e=0;e<22;e++)for(let t=0;t<36;t++){let n=a+e*37+t,r=n+36+1;this.idx.push(n,r,n+1,n+1,r,r+1)}}disc(e,t,n={}){let r=n.layer??pd.DIAL,i=n.uv2Rect||[0,0,1,1],a=n.color||[1,1,1];kd.getNormalMatrix(t);let o=new k(0,0,1).applyMatrix3(kd).normalize(),s=(t,n)=>[i[0]+(i[2]-i[0])*(t/e*.5+.5),i[1]+(i[3]-i[1])*(.5-n/e*.5)],c=this._vert(new k(0,0,0).applyMatrix4(t),o,[.5,.5],a,r,s(0,0));for(let n=0;n<=40;n++){let i=n/40*Math.PI*2,l=Math.cos(i)*e,u=Math.sin(i)*e;this._vert(new k(l,u,0).applyMatrix4(t),o,[l/e*.5+.5,.5-u/e*.5],a,r,s(l,u)),n>0&&this.idx.push(c,c+n,c+n+1)}}prop(e,t){let n=this.assets,r=n.info.props[e];if(!r)throw Error(`StallKit: no prop `+e);let i=n.verts,a=n.info.vertexFloats,o=Pd(n,e,r);kd.getNormalMatrix(t);let s=this.pos.length/3;for(let e=0;e<r.vCount;e++){let n=(r.vOff+e)*a;Ad.set(i[n],i[n+1],i[n+2]).applyMatrix4(t),jd.set(i[n+3],i[n+4],i[n+5]).applyMatrix3(kd).normalize(),this._vert(Ad,jd,[i[n+6],i[n+7]],[1,1,1],pd.PROP+(o?o.layer[e]:i[n+8]),o?[o.uv2[e*2],o.uv2[e*2+1]]:[0,0])}for(let e=0;e<r.iCount;e++)this.idx.push(s+n.index[r.iOff+e])}bounds(e){return this.assets.info.props[e]}build(){let e=new N;return e.setAttribute(`position`,new M(this.pos,3)),e.setAttribute(`normal`,new M(this.nrm,3)),e.setAttribute(`uv`,new M(this.uv,2)),e.setAttribute(`color`,new M(this.col,4)),e.setAttribute(`aLayer`,new M(this.layer,1)),e.setAttribute(`aUV2`,new M(this.uv2,2)),e.setIndex(new qt(this.idx,1)),e.computeBoundingBox(),e.computeBoundingSphere(),e}},Nd=new Map;function Pd(e,t,n){if(t!==`wooden_lantern_01`)return null;if(Nd.has(t))return Nd.get(t);let r=e.info.layers.indexOf(`wooden_lantern_01_1`);if(r<0)return null;let i=e.verts,a=e.info.vertexFloats,o=n.vCount,s=new Int32Array(o).map((e,t)=>t),c=e=>{for(;s[e]!==e;)e=s[e]=s[s[e]];return e},l=(e,t)=>{s[c(e)]=c(t)},u=new Map;for(let e=0;e<o;e++){let t=(n.vOff+e)*a,r=`${Math.round(i[t]*1e4)},${Math.round(i[t+1]*1e4)},${Math.round(i[t+2]*1e4)}`;u.has(r)?l(e,u.get(r)):u.set(r,e)}for(let t=0;t<n.iCount;t+=3){let r=e.index[n.iOff+t];l(r,e.index[n.iOff+t+1]),l(r,e.index[n.iOff+t+2])}let d=new Map;for(let e=0;e<o;e++){let t=c(e),r=(n.vOff+e)*a,o=d.get(t);o||d.set(t,o=[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let e=0;e<3;e++)o[e]=Math.min(o[e],i[r+e]),o[e+3]=Math.max(o[e+3],i[r+e])}let f={layer:new Float32Array(o),uv2:new Float32Array(o*2)};for(let e=0;e<o;e++){let t=d.get(c(e)),o=(n.vOff+e)*a,s=t[3]-t[0]<t[5]-t[2],l=t[4]-t[1]>.2&&t[1]>.045&&t[4]<.3&&Math.min(t[3]-t[0],t[5]-t[2])<.015;f.layer[e]=l?r:i[o+8],f.uv2[e*2]=s?i[o+2]:i[o],f.uv2[e*2+1]=i[o+1]}return Nd.set(t,f),f}var Fd={cylinder:(e,t,n,r=16,i=!1)=>new wn(e,t,n,r,1,i),torus:(e,t,n=8,r=24)=>new Dn(e,t,n,r),sphere:(e,t=14,n=10)=>new Cn(e,t,n),lathe:(e,t=16)=>new On(e.map(([e,t])=>new E(e,t)),t)},Id={x:49.9,z:-74.6,yaw:1.45},Ld=.06,Rd=1.27,zd=class{constructor({scene:e,terrain:t,colliders:n}){let r=t.heightAt(Id.x,Id.z);this.material=Fu(`fishStand`),this.group=new Lt,this.group.name=`FishStand`,this.group.position.set(Id.x,r,Id.z),this.group.rotation.y=Id.yaw,e.add(this.group),this.ready=Td().then(e=>{let t=new cn(Hd(e),e.material);t.name=`FishStandStall`,t.castShadow=!0,this.group.add(t)}).catch(e=>{console.error(`FishStand: stall assets failed, using the plain stall`,e);let t=new cn(Bd(),this.material);t.castShadow=!0,this.group.add(t)});let i=new k(.2,0,.12).applyAxisAngle(new k(0,1,0),Id.yaw);if(this.vendor=new dd({name:`老喬 · 收魚商`,kind:`buyer`,position:new k(Id.x+i.x,r+Ld,Id.z+i.z),yaw:Id.yaw,radius:3.2,greeting:`來看看你釣到了什麼。價錢公道，現付現金。`,idle:`沒魚可賣？碼頭邊的石鱸正咬餌呢。`,material:this.material,character:{url:`https://dgreenheck.github.io/tidewater/models/characters/joe.glb`,idle:`idle_neutral_01`,talk:`gestic_talk_relaxed_01`,greet:`wave_01`}}),e.add(this.vendor.group),n){n.addBox(new k(Id.x,r+1.2,Id.z),new k(1.45,1.2,.95),Id.yaw,{tag:`fishStand`});for(let[e,t,i,a,o]of[[-1.85,.25,.45,.25,.35],[1.8,-.2,.3,.6,.23],[1.55,1.05,.2,.2,.28],[1.95,1.45,.35,.25,.42]]){let s=new k(e,0,t).applyAxisAngle(new k(0,1,0),Id.yaw);n.addBox(new k(Id.x+s.x,r+o,Id.z+s.z),new k(i,o,a),Id.yaw,{tag:`fishStandProps`})}}}iceFish(){let e=[],t=[[`jack`,.36],[`redSnapper`,.34],[`yellowtail`,.3],[`grunt`,.26],[`mullet`,.33]],n=new j().makeRotationY(Id.yaw).setPosition(Id.x,this.group.position.y,Id.z);return t.forEach(([t,r],i)=>{let a=Vo.restHeight(mu[t].model,r),o=new j().makeRotationY(i%2?.12:-.1).setPosition(-.55+(i%2?.04:-.04),Rd+a+.006*i,.7+i*.085);e.push({species:t,frame:new j().multiplyMatrices(n,o),L:r,pose:i%2?`sideFlip`:`side`})}),e}update(e,t){this.vendor.update(e,t)}};function Bd(){let e=[],t=(t,n)=>e.push(ns(t,n)),n=(e=9075302)=>({color:e,rough:.9,pattern:Q.wood}),r=(e=9075302)=>({color:e,rough:.9,pattern:Q.woodX}),i={color:9212566,rough:.55,metal:.7,pattern:Q.rusty},a=(e,t,n)=>new k(e,t,n),o=7,s=()=>(o=o*16807%2147483647)/2147483647,c=e=>(s()-.5)*e;for(let[e,r,i]of[[-1.25,.75,2.45],[1.25,.75,2.42],[-1.25,-.75,2.12],[1.25,-.75,2.15]])t(H(.1,i,.1),{...n(8219736),matrix:V(e,i/2,r,c(.03),0,c(.03))});let l=.12;for(let e=0;e<7;e++){let n=.12+s()*.04;e!==1&&t(H(2.56+c(.05),n-.012,.025),{...r([9338472,8022872,10128504,7299663][e%4]),matrix:V(c(.03),l+n/2,.8,0,c(.02),c(.015))}),l+=n}for(let e=0;e<4;e++)t(H(2.7,.045,.15),{...r(e%2?10193780:9272680),matrix:V(c(.02),1.02,.66+e*.155,0,c(.015),0)});t(H(2.5,.035,.3),{...r(8022872),matrix:V(0,.7,-.63)});for(let e=0;e<9;e++)t(H(2.52,.04,.165+c(.01)),{...r([8022872,7299663,8746338][e%3]),matrix:V(c(.02),.039999999999999994,-.7+e*.172,0,c(.02),0)});for(let e of[-1,1])for(let r=0;r<11;r++){let i=-.72+r*.145;t(H(.022,1+c(.06),.13),{...n([8746338,7825487,9602160][r%3]),matrix:V(e*1.3,.52,i,0,0,c(.02))})}for(let e=0;e<18;e++){let r=-1.25+e*.147;t(H(.135,2.05+c(.05),.022),{...n([8351579,9075300,7168078][e%3]),matrix:V(r,1.03,-.8,c(.01),0,0)})}for(let e of[-1.25,0,1.25])t(H(.07,.09,2),{...n(7168078),matrix:V(e,2.33,0,-.16)});for(let e=0;e<4;e++){let n=-1.14+e*.76;t(Vd(.8,2.1,9),{...i,matrix:V(n,2.4+(e===3?.03:0),.04,-.16+(e===3?.03:0),c(.02),c(.02))})}t(H(.9,.22,.5),{color:3108751,rough:.5,matrix:V(-.55,1.15,.85)}),t(H(.84,.03,.44),{color:15199984,rough:.15,matrix:V(-.55,1.255,.85)}),t(G(a(.6,2.25,.62),a(.6,1.75,.62),.006,4),{color:5593692,rough:.4,metal:1}),t(W(.1,.1,.05,18),{color:13222576,rough:.5,metal:.4,pattern:Q.rusty,matrix:V(.6,1.66,.62,Math.PI/2,0,0)}),t(W(.14,.11,.05,16),{color:11120819,rough:.35,metal:1,matrix:V(.6,1.45,.62)});for(let e=0;e<5;e++)t(as(.06,10,8),{color:[14832938,15909424,15262416,3116911,14832938][e],rough:.5,matrix:V(-1.1+e*.5,2.05+c(.1),.95)});for(let e=0;e<5;e++)t(G(a(-1.1+e*.5,2.4,.95),a(-1.1+e*.5,2.1,.95),.004,3),{color:13351321,rough:.9});return t(W(.16,.13,.3,14,1,!0),{color:4025738,rough:.6,pattern:Q.rusty,matrix:V(1.6,.15,.9)}),t(W(.15,.15,.02,14),{color:2763306,rough:.9,matrix:V(1.6,.02,.9)}),t(H(.55,.75,.03),{color:2764844,rough:.9,matrix:V(1.75,.4,1,-.28,.3,0)}),t(H(.6,.8,.02),{...n(8022872),matrix:V(1.75,.4,.985,-.28,.3,0)}),is(e)}function Vd(e,t,n){let r=new Sn(e,.012,t,Math.max(2,n*4),1,1),i=r.attributes.position;for(let t=0;t<i.count;t++){let r=i.getX(t);i.setY(t,i.getY(t)+Math.sin((r/e+.5)*n*Math.PI*2)*.012)}return r.computeVertexNormals(),r}function Hd(e){let t=new Md(e,7),{WALL:n,DECK:r,TIN:i,SIGN:a,CHALK:o,PLAIN:s,FLOAT:c,DIAL:l}=pd,u=(e,t,n)=>new k(e,t,n),d=e=>t.jit(e),f=()=>{let e=.86+t.rnd()*.22;return[e,e*(.97+t.rnd()*.05),e*(.94+t.rnd()*.06)]};t.box(2.6,.04,1.62,$(0,.039999999999999994,-.02),{layer:r,along:`x`,color:f()});for(let[e,n,i]of[[-1.25,.75,2.45],[1.25,.75,2.42],[-1.25,-.75,2.12],[1.25,-.75,2.15]])t.box(.1,i,.1,$(e,i/2,n,d(.2),d(.03),d(.03)),{layer:r,along:`y`,color:f()});t.box(2.72,.12,.07,$(0,2.36,.8,0,0,d(.01)),{layer:r,along:`x`,color:f()}),t.box(2.72,.1,.07,$(0,2.06,-.8),{layer:r,along:`x`,color:f()}),t.box(2.6,2.05,.03,$(0,1.05,-.815),{layer:n,along:`x`,color:f()});for(let e of[-1,1])t.box(.03,1.05,1.55,$(e*1.3,.55,0),{layer:n,along:`z`,color:f()});t.box(2.6,.98,.03,$(0,.53,.815),{layer:n,along:`x`,color:f()});for(let e of[-1,1])t.box(.08,.98,.03,$(e*1.24,.53,.84),{layer:r,along:`y`,color:f()});t.box(2.72,.05,.56,$(0,1.02,.86,0,0,d(.008)),{layer:r,along:`x`,color:f()}),t.box(2.5,.035,.3,$(0,.7,-.63),{layer:r,along:`x`,color:f()});for(let e of[-1.1,0,1.1])t.box(.03,.18,.26,$(e,.6,-.66),{layer:r,along:`y`,color:f()});for(let e of[-1.25,0,1.25])t.box(.07,.09,2,$(e,2.33,0,0,-.16),{layer:r,along:`z`,color:f()});for(let e=0;e<3;e++){let n=-.9+e*.9;t.corrugated(.98,2.12,$(n,2.405+e*.006+(e===2?.02:0),.04,d(.02),-.16+(e===2?.02:0),d(.02)),t.rnd(),[1,1,1])}t.box(2.3,.32,.035,$(0,2.13,.855,0,0,d(.01)),{layer:a,along:`x`,uv2Rect:hd.joe});let p=-.55,m=.86,h=.25,g=.98,_=.54,v=.025;t.box(g,.025,_,$(p,1.0574999999999999,m),{layer:r,along:`x`,color:f()});for(let e of[-1,1])t.box(g,h,v,$(p,1.17,m+e*(_/2-v/2)),{layer:r,along:`x`,color:f()}),t.box(v,h,_-2*v,$(p+e*(g/2-v/2),1.17,m),{layer:r,along:`z`,color:f()});for(let e of[-1,1])for(let n of[-1,1])t.box(.05,.23,.05,$(p+e*(g/2-.012),1.17,m+n*(_/2-.012)),{layer:s,color:[.55,.57,.56],params:[.45,1]});t.ice(g-2*v-.01,_-2*v-.01,$(p,1.245,m),.02),t.prop(`wooden_cutting_board`,$(.32,1.045,.88,.12)),t.prop(`fish_knife`,$(.3,1.0939999999999999,.84,1.1,-Math.PI/2));let y=.62,b=.84,x={layer:s,color:[.52,.53,.52],params:[.38,1]};t.geometry(Fd.cylinder(.004,.004,.5,6),$(y,2.06,b),x),t.geometry(Fd.torus(.018,.004,6,14),$(y,1.82,b,Math.PI/2),x),t.geometry(Fd.cylinder(.1,.1,.05,28),$(y,1.7,b,0,Math.PI/2),{layer:c,color:[.55,.1,.07]}),t.geometry(Fd.torus(.093,.009,8,32),$(y,1.7,.866),{layer:s,color:[.62,.6,.56],params:[.36,1]}),t.disc(.088,$(y,1.7,.8664999999999999),{layer:l,uv2Rect:hd.dial}),t.box(.005,.075,.003,$(y,1.7,.872,0,0,-.9).multiply(new j().makeTranslation(0,.03,0)),{layer:s,color:[.08,.07,.06],params:[.4,0]}),t.geometry(Fd.cylinder(.003,.003,.1,6),$(y,1.6,b),x),t.geometry(Fd.lathe([[0,0],[.12,.008],[.15,.035],[.155,.04]],24),$(y,1.43,b),{layer:s,color:[.72,.72,.7],params:[.5,1]});for(let e=0;e<3;e++){let n=e/3*Math.PI*2;t.geometry(Gd(u(y,1.55,b),u(y+Math.cos(n)*.145,1.47,b+Math.sin(n)*.145)),new j,x)}let S=[[.75,.22,.08],[.82,.8,.74],[.78,.6,.12],[.75,.22,.08]];for(let e=0;e<4;e++){let n=u(-1.36-e%2*.07,1.95-e*.2,.82+e%2*.05);t.geometry(Wd(),$(n.x,n.y,n.z,t.rnd()*3,d(.3),d(.3)),{layer:c,color:S[e]}),t.rope([u(-1.31,2.25-e*.05,.8),u(n.x,n.y+.11,n.z)],.005)}return t.prop(`lifebuoy`,$(1.345,1.05,-.3,Math.PI/2+.03,0,.1)),t.rope([u(-.9,2.32,.1),u(-.9,2.16,.1)],.004),t.prop(`wooden_lantern_01`,$(-.9,1.64,.1,.4)),t.prop(`fishermans_hat`,$(-.4,1.72,-.73,.2,Math.PI/2-.3)),t.coil(-.95,Ld,-.5,.2,5,.012,[.66,.58,.42]),Kd(t,-1.335,1.08,-.68,.62,.8),t.prop(`wooden_crate_01`,$(-1.85,0,.25,Math.PI/2+.06)),t.prop(`wooden_crate_01`,$(-1.84,.335,.28,Math.PI/2-.1)),t.prop(`wooden_crate_02`,$(1.8,0,-.2,.03)),t.prop(`wooden_bucket_01`,$(1.55,0,1.05,.7)),Ud(t,$(1.95,0,1.45,-.35),{layer:r,color:f()}),t.build()}function Ud(e,t,n){let r=(r,i)=>{let a=t.clone().multiply($(0,0,0,i?0:Math.PI,r));e.box(.62,.035,.025,a.clone().multiply($(0,.86,0)),{...n,along:`x`}),e.box(.62,.035,.025,a.clone().multiply($(0,.05,0)),{...n,along:`x`});for(let t of[-1,1])e.box(.035,.88,.025,a.clone().multiply($(t*.29,.44,0)),{...n,along:`y`});e.box(.55,.78,.012,a.clone().multiply($(0,.455,0)),{layer:pd.CHALK,uv2Rect:i?hd.prices:[.99,.99,1,1]})};r(-.24,!0),r(-.24,!1)}function Wd(){let e=[];for(let t=0;t<=12;t++){let n=t/12,r=Math.min(n,1-n)/.25;e.push([.014+.05*Math.sqrt(Math.min(1,r)*(2-Math.min(1,r))),(n-.5)*.19])}return Fd.lathe(e,14)}function Gd(e,t){let n=t.clone().sub(e),r=n.length(),i=Math.max(2,Math.round(r/.018)),a=new D().setFromUnitVectors(new k(0,1,0),n.clone().normalize()),o=[];for(let t=0;t<i;t++){let r=Fd.torus(.006,.0015,4,8);r.scale(1,1.6,1);let s=new j().compose(e.clone().addScaledVector(n,(t+.5)/i),a.clone().multiply(new D().setFromAxisAngle(new k(0,1,0),t%2?Math.PI/2:0)),new k(1,1,1));r.applyMatrix4(s),o.push(r)}return Vn(o)}function Kd(e,t,n,r,i,a){let o=(e,t,n)=>new k(e,t,n),s=[];for(let c=0;c<=12;c++){let l=[];for(let s=0;s<=16;s++){let u=s/16,d=c/12,f=r+i+(u-.5)*2*i*(1-d*.18)+e.jit(.012),p=n-d*a-Math.sin(u*Math.PI)*.06*d+e.jit(.01);l.push(o(t-.015-Math.sin(d*Math.PI*.5)*.03-e.rnd()*.01,p,f))}s.push(l)}let c=[.33,.36,.26];for(let t=0;t<=12;t++)e.rope(s[t],.0022,c,3);for(let t=0;t<=16;t++)e.rope(s.map(e=>e[t]),.0022,c,3);e.rope(s[0].map(e=>e.clone().add(o(0,.012,0))),.006,[.6,.53,.38]);for(let t=0;t<3;t++){let n=s[0][3+t*5];e.geometry(Wd(),$(n.x-.03,n.y-.02,n.z,0,0,Math.PI/2),{layer:pd.FLOAT,color:[.8,.78,.7]})}}var qd={x:85.5,z:-60.5,yaw:-1.9},Jd=class{constructor({scene:e,terrain:t,colliders:n,material:r=null}){let i=t.heightAt(qd.x,qd.z);this.material=r||Fu(`chandlery`),this.group=new Lt,this.group.name=`Chandlery`,this.group.position.set(qd.x,i,qd.z),this.group.rotation.y=qd.yaw,e.add(this.group),this.ready=Td().then(e=>{let t=new cn(Xd(e),e.material);t.name=`ChandleryStall`,t.castShadow=!0,this.group.add(t)}).catch(e=>{console.error(`Chandlery: stall assets failed, using the plain table`,e);let t=new cn(Yd(),this.material);t.castShadow=!0,this.group.add(t)});let a=new k(0,0,-.75).applyAxisAngle(new k(0,1,0),qd.yaw),o=qd.x+a.x,s=qd.z+a.z;if(this.vendor=new dd({name:`瑪塔 · 船用品店`,kind:`shop`,position:new k(o,t.heightAt(o,s),s),yaw:qd.yaw,radius:3,greeting:`魚線、捲線器、更大的魚艙、柴油。你需要什麼？`,material:this.material,character:{url:`https://dgreenheck.github.io/tidewater/models/characters/marta.glb`,idle:`idle_neutral_01`,talk:`gestic_talk_neutral_01`,greet:`wave_01`},look:{shirt:9059122,trousers:3095370,apron:4020810,hat:2898500,hair:3812386,skin:8016438}}),e.add(this.vendor.group),n){n.addBox(new k(qd.x,i+.45,qd.z),new k(1,.45,.4),qd.yaw,{tag:`chandlery`});for(let[e,t,r,a,o]of[[0,-1.4,.62,.22,.8],[1.25,.2,.3,.3,.26],[-1.35,-.9,.15,.3,.9]]){let s=new k(e,0,t).applyAxisAngle(new k(0,1,0),qd.yaw);n.addBox(new k(qd.x+s.x,i+o,qd.z+s.z),new k(r,o,a),qd.yaw,{tag:`chandleryProps`})}}}update(e,t){this.vendor.update(e,t)}};function Yd(){let e=[],t=(t,n)=>e.push(ns(t,n)),n=11,r=()=>(n=n*16807%2147483647)/2147483647,i=e=>(r()-.5)*e,a=e=>({color:e,rough:.9,pattern:Q.woodX}),o=e=>({color:e,rough:.9,pattern:Q.wood}),s=(e,t,n)=>new k(e,t,n);for(let e of[-.75,.75])for(let n of[-1,1])t(H(.06,.95,.06),{...o(8022872),matrix:V(e,.43,n*.22,n*.28,0,0)});for(let e=0;e<3;e++)t(H(2,.035,.26),{...a([9338472,8219994,9799280][e]),matrix:V(i(.02),.9,-.27+e*.27,0,i(.02),0)});t(H(.5,.18,.3),{color:3107402,rough:.5,pattern:Q.rusty,matrix:V(-.55,1.01,.02)}),t(H(.5,.02,.3),{color:3107402,rough:.5,matrix:V(-.55,1.2,-.16,-1.2,0,0)});for(let e=0;e<4;e++)t(W(.045,.045,.05,14),{color:[14210248,3842248,14729280,14210248][e],rough:.5,matrix:V(.05+e*.11,.945,.12,Math.PI/2,0,0)});for(let e=0;e<2;e++)t(W(.04,.04,.05,16),{color:8227472,rough:.3,metal:1,matrix:V(.6+e*.2,.96,-.1)}),t(G(s(.6+e*.2,.99,-.1),s(.64+e*.2,.99,-.14),.004,5),{color:3355443,rough:.4,metal:1});for(let e=0;e<3;e++)t(H(.18,.34,.3),{color:e===1?2054698:11675164,rough:.55,pattern:Q.rusty,matrix:V(1.25+i(.05),.17,-.2+e*.22,0,i(.4),0)});for(let e=0;e<4;e++)t(os(.2-e*.012,.018,6,20),{color:13218954,rough:.9,pattern:Q.cloth,matrix:V(-1.3,.02+e*.035,.2,Math.PI/2,0,0)});for(let e=0;e<3;e++)t(as(.09,10,8),{color:[14832938,15262416,15909424][e],rough:.5,matrix:V(-1.1+e*.12,.09,-.3)});return t(H(.7,.5,.025),{color:2764844,rough:.9,matrix:V(0,.5,.33,-.2,0,0)}),t(H(.76,.56,.02),{...a(8022872),matrix:V(0,.5,.315,-.2,0,0)}),is(e)}function Xd(e){let t=new Md(e,11),{DECK:n,SIGN:r,PLAIN:i,ROPE:a,FLOAT:o}=pd,s=(e,t,n)=>new k(e,t,n),c=e=>t.jit(e),l=()=>{let e=.88+t.rnd()*.2;return[e,e,e*.97]},u=.83;t.prop(`WoodenTable_03`,$(0,0,0,.01)),t.prop(`metal_toolbox`,$(-.38,u,-.02,.12)),[[.86,.86,.8],[.18,.48,.72],[.82,.68,.16],[.16,.42,.2],[.86,.86,.8]].forEach((e,n)=>{let r=.05+n*.1,o=.12+n%2*.03;t.geometry(Fd.cylinder(.042,.042,.06,20),$(r,.875,o,0,0,Math.PI/2),{layer:a,color:e,uvScale:[.26,3]});for(let e of[-1,1])t.geometry(Fd.cylinder(.05,.05,.006,20),$(r+e*.033,.875,o,0,0,Math.PI/2),{layer:i,color:[.12,.12,.13],params:[.4,0]})});for(let e=0;e<2;e++)Qd(t,$(.18+e*.22,u,-.14,.5+e*.4));for(let e=0;e<4;e++)t.box(.09,.14,.012,$(.5+e%2*.1,.8999999999999999,-.05+(e>>1)*.02,.1,-.35),{layer:i,color:[[.8,.2,.15],[.9,.75,.2],[.2,.5,.75],[.85,.85,.82]][e],params:[.35,0]});t.coil(-.05,u,-.18,.1,4,.005,[.25,.5,.3]),t.prop(`wooden_display_shelves_01`,$(0,0,-1.4,Math.PI/2)),Zd(t.bounds(`wooden_display_shelves_01`)).forEach((e,n)=>{for(let r=0;r<3;r++){let i=-.35+r*.35;if((n+r)%3==0)t.coil(i,e,-1.4,.13,4,.011,[.7,.62,.45]);else if((n+r)%3==1)for(let r=0;r<3;r++)t.geometry($d(),$(i-.08+r*.08,e+.06,-1.4+c(.05),c(.4),Math.PI/2,0),{layer:o,color:[[.75,.22,.08],[.82,.8,.74],[.78,.6,.12]][(r+n)%3]});else t.geometry(Fd.cylinder(.06,.06,.12,18),$(i,e+.06,-1.4),{layer:a,color:[.88,.86,.8],uvScale:[.38,3]})}});for(let e of[-1,1])t.box(.09,2.7,.09,$(e*1.08,1.35,-1.72,c(.2),c(.02),c(.02)),{layer:n,along:`y`,color:l()});t.box(2.3,.56,.04,$(0,2.28,-1.66,0,0,c(.012)),{layer:r,along:`x`,uv2Rect:hd.marta}),t.rope([s(-1.08,1.9,-1.66),s(-1.13,1.62,-1.58)],.006),t.geometry(ef(),$(-1.14,1.36,-1.57,c(1),0,-.08),{layer:o,color:[.84,.83,.8]}),t.rope([s(1.08,1.95,-1.66),s(1.08,1.86,-1.62)],.006),t.prop(`lifebuoy`,$(1.08,1.47,-1.6,.04,0,-.05)),t.rope([s(-.75,2,-1.62),s(-.75,1.86,-1.45)],.004),t.prop(`wooden_lantern_01`,$(-.75,1.36,-1.45,.3)),t.prop(`life_jacket`,$(-1.08,1.05,-1.6,.08)),t.prop(`metal_jerrycan_green`,$(1.1,0,.05,.3)),t.prop(`metal_jerrycan_green`,$(1.38,0,.32,-.25)),t.prop(`plastic_jerrycan`,$(1.2,0,.45,1.3)),t.geometry(ef(),$(-.82,.1,.36,.3,0,Math.PI/2-.1),{layer:o,color:[.16,.3,.5]}),t.coil(-1.15,0,.55,.3,6,.016,[.72,.66,.5]),t.prop(`wooden_crate_01`,$(1.35,0,-.75,Math.PI/2+.2)),t.box(.06,1.2,.06,$(-1.35,.6,-1.05),{layer:n,along:`y`,color:l()}),t.box(.06,1.2,.06,$(-1.35,.6,-.6),{layer:n,along:`y`,color:l()}),t.box(.06,.05,.6,$(-1.35,1.12,-.83),{layer:n,along:`z`,color:l()}),t.box(.08,.04,.6,$(-1.35,.1,-.83),{layer:n,along:`z`,color:l()});for(let e=0;e<4;e++){let n=$(-1.35,.12,-1+e*.12,0,0,-.08-e*.02);t.geometry(Fd.cylinder(.0035,.009,2.1,8),n.clone().multiply($(0,1.05,0)),{layer:i,color:[.03,.03,.035],params:[.2,0]}),t.geometry(Fd.cylinder(.014,.014,.3,10),n.clone().multiply($(0,.2,0)),{layer:i,color:[.55,.42,.28],params:[.85,0]}),Qd(t,n.clone().multiply($(0,.42,.02,0,Math.PI/2)),.7)}return t.build()}function Zd(e){let t=e.max[1];return[.08,.36,.64,.92,1.2].map(e=>e*t/1.556).filter(e=>e<t-.1)}function Qd(e,t,n=1){let r=new j().makeScale(n,n,n),i=t.clone().multiply(r),a={layer:pd.PLAIN,color:[.25,.26,.28],params:[.35,1]};e.box(.012,.03,.05,i.clone().multiply($(0,.015,0)),a),e.geometry(Fd.cylinder(.028,.028,.045,16),i.clone().multiply($(0,.05,0,0,Math.PI/2)),a),e.geometry(Fd.cylinder(.022,.024,.03,16),i.clone().multiply($(0,.05,.035,0,Math.PI/2)),{layer:pd.PLAIN,color:[.7,.62,.45],params:[.3,1]}),e.box(.004,.05,.004,i.clone().multiply($(.028,.05,-.005)),a)}function $d(){let e=[];for(let t=0;t<=12;t++){let n=t/12,r=Math.min(1,Math.min(n,1-n)/.25);e.push([.012+.04*Math.sqrt(r*(2-r)),(n-.5)*.15])}return Fd.lathe(e,12)}function ef(){let e=[];for(let t=0;t<=14;t++){let n=t/14,r=Math.min(1,Math.min(n,1-n)/.18);e.push([.01+.075*Math.sqrt(r*(2-r)),(n-.5)*.5])}return Fd.lathe(e,16)}var tf=new k(0,-2e3,0),nf=new j().makeBasis(new k(0,0,1),new k(1,0,0),new k(0,1,0));new j().makeBasis(new k(0,1,0),new k(0,0,1),new k(1,0,0));var rf=new j,af=new j,of=new D,sf=new k,cf=new k,lf=new k;function uf(e,t){return _u(e,t)/100}var df=class{constructor({scene:e,stall:t=[]}){let n=this.props=new Vo;this.slot={};let r=0;af.makeTranslation(tf.x,tf.y,tf.z);for(let e of hu){let t=mu[e].model;n.add(`whole`,t,af,`gill`,.3,{anchor:Vo.gillAnchor(t),cloudy:.1,wet:1}),this.slot[e]=r++}for(let e of t)n.add(`whole`,mu[e.species].model,e.frame,e.pose||`side`,e.L,{cloudy:.5,wet:.7});for(let e of t.filter(e=>e.ice))n.add(`ice`,null,e.ice,`flat`,.5,{seed:.3,flags:0});this.mesh=n.build(),this.mesh.name=`GameFish`,e.add(this.mesh),this.shown=null,this.t=0}show(e,t,n,r,i){let a=this.slot[e];if(a===void 0)return;this.shown!==e&&this.hide(),this.shown=e,this.t+=i;let o=mu[e].model,s=uf(e,t),c=Math.sin(this.t*11)*.9*Math.exp(-this.t*.5),l=Math.sin(this.t*2.6)*.25*Math.exp(-this.t*.4);of.setFromAxisAngle(lf.set(0,1,0),r+l),af.makeRotationFromQuaternion(of).setPosition(n),this.place(a,af,nf,s,Vo.gillAnchor(o),c,0,.4+.4*Math.max(0,Math.sin(this.t*7)))}hide(){this.shown!==null&&(af.makeTranslation(tf.x,tf.y,tf.z),this.place(this.slot[this.shown],af,nf,.3,[0,0,0],0,0,0),this.shown=null,this.t=0)}place(e,t,n,r,i,a,o,s){let c=this.props;rf.multiplyMatrices(t,n),rf.decompose(sf,of,cf),sf.sub(lf.set(i[0],i[1],i[2]).multiplyScalar(r).applyQuaternion(of));let l=c.batch.data,u=e*16;l[u]=sf.x,l[u+1]=sf.y,l[u+2]=sf.z,l[u+3]=r,l[u+4]=of.x,l[u+5]=of.y,l[u+6]=of.z,l[u+7]=of.w,l[u+9]=a,l[u+10]=o,l[u+11]=s,c.pos[e*4]=sf.x,c.pos[e*4+1]=sf.y,c.pos[e*4+2]=sf.z,c.pos[e*4+3]=r,c.batch.upload()}},ff=new k(0,6e3,0),pf=new k(0,4800,0),mf=new j().makeBasis(new k(0,0,1),new k(0,1,0),new k(-1,0,0)),hf=2,gf=540,_f=255,vf=16,yf=new j,bf=new j,xf=new D,Sf=new D,Cf=new k,wf=new k,Tf=new k,Ef=typeof HTMLCanvasElement<`u`&&typeof document<`u`&&typeof document.createElement==`function`,Df=class{constructor(){let e=this.props=new Vo;this.slot={},bf.makeTranslation(pf.x,pf.y,pf.z),hu.forEach((t,n)=>{e.add(`whole`,mu[t].model,bf,`side`,.3,{cloudy:.08,wet:1,seed:.37}),this.slot[t]=n}),this.mesh=e.build(),this.mesh.name=`FishPortrait`,this.mesh.frustumCulled=!1,this.scene=new Rt,this.scene.add(this.mesh),this.scene.updateMatrixWorld(!0),this.renderer=new ki,this.camera=new vn(vf,2,.05,200);let t=this.block=Yr(`fishPortrait`);this._dbg=new A;let n=t.onBeforePack;this.light={dir:new k(-.45,.78,.55).normalize(),color:new k(3.1,3,2.85),env:1,sweep:.4},t.onBeforePack=()=>{n();let e=t.fields;e.sunDir.value=this.light.dir,e.sunColor.value=this.light.color,e.envIntensity.value=this.light.env,e.night.value=0,this._dbg.set(this.light.sweep,0,0,0),e.debug.value=this._dbg},this.exposure=new tr(`PortraitParams`,{exposure:[`f32`,1.15],ss:[`f32`,hf]},{label:`portrait`}),this.targets={},this.shown=null,this.live=null,this.canvas=null,this.context=null,this.present=null,this.toThumb=null,this.thumbs=new Map,this.queue=[],this.pending=new Map,this.busy=!1}_target(e,t,n){let r=this.targets[e];return r&&r.w===t&&r.h===n?r:(r&&(r.hdr.destroy(),r.depth.destroy()),r=this.targets[e]={w:t,h:n,hdr:new qn({label:`portrait.`+e,width:t,height:n,format:`rgba16float`,usage:[`render`,`sample`]}),depth:new qn({label:`portrait.`+e+`.depth`,width:t,height:n,format:`depth32float`,usage:[`render`]})},r)}_pass(e,t){return new Zi({label:`fish portrait `+e,bindings:{portraitSrc:{texture:t,sampleType:`unfilterable-float`},portrait:{uniform:this.exposure}},colorFormats:[e],code:Ul+`
fn fragment( in: FSIn ) -> vec4f {
	let n = i32( portrait.ss );
	let base = vec2i( in.pos.xy ) * n;
	var rgb = vec3f( 0.0 );
	var a = 0.0;
	for ( var y = 0; y < n; y++ ) {
		for ( var x = 0; x < n; x++ ) {
			let c = textureLoad( portraitSrc, base + vec2i( x, y ), 0 );
			let cov = sat( c.a );
			rgb += acesFilmicToneMapping( max( c.rgb, vec3f( 0.0 ) ) / max( cov, 1e-4 ), portrait.exposure ) * cov;
			a += cov;
		}
	}
	let k = 1.0 / f32( n * n );
	rgb *= k;
	a *= k;
	// premultiplied: encode the colour, then weight by coverage
	let straight = rgb / max( a, 1e-4 );
	return vec4f( linearToSrgb( straight ) * a, a );
}
`})}_place(e,t,{yaw:n=0,pitch:r=0,roll:i=0,x:a=0,y:o=0,curl:s=0,jaw:c=.15}={}){this.shown&&this.shown!==e&&this._park(this.shown),this.shown=e;let l=_u(e,t)/100;return xf.setFromAxisAngle(Tf.set(0,1,0),n),Sf.setFromAxisAngle(Tf.set(0,0,1),r),xf.multiply(Sf),Sf.setFromAxisAngle(Tf.set(1,0,0),i),xf.multiply(Sf),bf.makeRotationFromQuaternion(xf).setPosition(ff.x+a*l,ff.y+o*l,ff.z),this._write(this.slot[e],bf,l,s,c),l}_park(e){bf.makeTranslation(pf.x,pf.y,pf.z),this._write(this.slot[e],bf,.3,0,0)}_write(e,t,n,r,i){let a=this.props;yf.multiplyMatrices(t,mf),yf.decompose(Cf,xf,wf);let o=a.batch.data,s=e*16;o[s]=Cf.x,o[s+1]=Cf.y,o[s+2]=Cf.z,o[s+3]=n,o[s+4]=xf.x,o[s+5]=xf.y,o[s+6]=xf.z,o[s+7]=xf.w,o[s+9]=r,o[s+10]=0,o[s+11]=i,a.pos[e*4]=Cf.x,a.pos[e*4+1]=Cf.y,a.pos[e*4+2]=Cf.z,a.pos[e*4+3]=n,a.batch.upload()}_frame(e,t,n,r=.8){let i=this.camera;i.aspect=t/n,i.updateProjectionMatrix();let a=Math.tan(vf*Math.PI/360)*i.aspect,o=e*1.08/r/2/a;i.near=Math.max(.02,o-e*2),i.far=o+e*4,i.updateProjectionMatrix(),i.position.set(ff.x,ff.y+o*.06,ff.z+o),i.lookAt(ff.x,ff.y,ff.z),i.updateMatrixWorld()}_draw(e){ei(this.camera,e.w,e.h,{block:this.block}),this.props.cull(this.camera,-(++this._cullToken||(this._cullToken=1))),this.renderer.render(this.scene,{camera:this.camera,frameBlock:this.block,kind:`color`,label:`fish portrait`,colorViews:[e.hdr.view()],colorFormats:[`rgba16float`],depthView:e.depth.view(),depthFormat:`depth32float`,clearColors:[[0,0,0,0]],clearDepth:0,defines:{STUDIO_LIGHTING:1}})}attach(e){return!Ef||!e||!navigator.gpu?!1:(this.canvas!==e&&(this.canvas=e,this.context=e.getContext(`webgpu`),this.format=navigator.gpu.getPreferredCanvasFormat(),this.context.configure({device:P.device,format:this.format,alphaMode:`premultiplied`}),this.present=null),!0)}show(e,t){this.live={species:e,kg:t,t:0}}detach(){this.live=null}_liveTransform(e){let t=(e=>1-(1-Math.min(1,Math.max(0,e)))**3)(e/.7),n=Math.exp(-Math.max(0,e-.55)*4)*Math.sin(Math.max(0,e-.55)*9),r=-(1-t)*1.6+n*.05,i=(1-t)*.25,a=Math.sin(e*13)*.9*Math.exp(-e*1.6)*(e<.1?e*10:1);return{x:r,y:i,yaw:-(1-t)*.9+Math.sin(e*.55)*.2*t,roll:(1-t)*.5+Math.sin(e*.4+1)*.05,pitch:(1-t)*-.3+Math.sin(e*.7)*.03,curl:a,jaw:.12+.12*Math.max(0,Math.sin(e*5))*Math.exp(-e*.5)}}thumbnail(e){if(this.thumbs.has(e))return Promise.resolve(this.thumbs.get(e).url);if(this.pending.has(e))return this.pending.get(e);let t=new Promise(t=>this.queue.push({species:e,resolve:t}));return this.pending.set(e,t),t}thumbUrl(e){let t=this.thumbs.get(e);return t?t.url:(this.thumbnail(e),null)}_renderThumb(e){let{species:t}=e,n=this._target(`thumb`,gf*hf,510),r=mu[t].kg[0]*.4+mu[t].kg[1]*.6,i=this._place(t,r,{yaw:-.05,pitch:.02,curl:.06,jaw:.1});this.light.sweep=.45,this._frame(i,n.w,n.h,.84),this._draw(n),this.thumbTex||=new qn({label:`portrait.thumb8`,width:gf,height:_f,format:`rgba8unorm`,usage:[`render`,`copySrc`]}),this.toThumb||=this._pass(`rgba8unorm`,()=>this.targets.thumb.hdr),this.toThumb.render({colorViews:[this.thumbTex.view()],clear:[0,0,0,0]});let a=gf*4,o=Math.ceil(a/256)*256,s=P.device.createBuffer({label:`portrait.readback`,size:o*_f,usage:GPUBufferUsage.MAP_READ|GPUBufferUsage.COPY_DST});P.getEncoder().copyTextureToBuffer({texture:this.thumbTex.getGPU()},{buffer:s,bytesPerRow:o,rowsPerImage:_f},{width:gf,height:_f,depthOrArrayLayers:1}),this.busy=!0,P.onSubmit(null,()=>{s.mapAsync(GPUMapMode.READ).then(async()=>{let n=new Uint8Array(s.getMappedRange()),r=new Uint8ClampedArray(a*_f);for(let e=0;e<_f;e++)r.set(n.subarray(e*o,e*o+a),e*a);s.unmap(),s.destroy();for(let e=0;e<r.length;e+=4){let t=r[e+3];t>0&&t<255&&(r[e]=Math.min(255,r[e]*255/t),r[e+1]=Math.min(255,r[e+1]*255/t),r[e+2]=Math.min(255,r[e+2]*255/t))}let i={url:null,pixels:r,width:gf,height:_f};i.url=await Of(r,gf,_f),this.thumbs.set(t,i),this.pending.delete(t),this.busy=!1,e.resolve(i.url),this.onThumb&&this.onThumb(t,i.url)}).catch(n=>{console.warn(`fish thumbnail failed`,n),this.busy=!1,this.pending.delete(t),e.resolve(null)})})}update(e){if(!P.device)return;let t=this.live;if(t&&this.context){t.t+=e;let n=this.canvas,r=Math.min(2,globalThis.devicePixelRatio||1),i=Math.max(2,Math.min(1600,Math.round(n.clientWidth*r))),a=Math.max(2,Math.round(i*(n.clientHeight/Math.max(1,n.clientWidth))));(n.width!==i||n.height!==a)&&(n.width=i,n.height=a);let o=this._target(`live`,i*hf,a*hf),s=this._liveTransform(t.t),c=this._place(t.species,t.kg,s);this.light.sweep=-1.1+t.t*.32%2.6,this._frame(c,o.w,o.h,.78),this._draw(o),this.present||=this._pass(this.format,()=>this.targets.live.hdr),this.present.render({colorViews:[this.context.getCurrentTexture().createView()],clear:[0,0,0,0]});return}!this.busy&&this.queue.length&&this._renderThumb(this.queue.shift())}};async function Of(e,t,n){if(!Ef)return null;try{let r=typeof OffscreenCanvas<`u`?new OffscreenCanvas(t,n):Object.assign(document.createElement(`canvas`),{width:t,height:n});r.getContext(`2d`).putImageData(new ImageData(e,t,n),0,0);let i=r.convertToBlob?await r.convertToBlob({type:`image/png`}):await new Promise(e=>r.toBlob(e,`image/png`));return URL.createObjectURL(i)}catch{return null}}var kf=`
.gm-purse { position: absolute; top: var(--tw-edge); right: var(--tw-edge); display: flex; gap: var(--tw-3); align-items: center;
	padding: var(--tw-2) var(--tw-4); border-radius: 999px; font: 500 var(--tw-fs-lg) var(--tw-font); color: var(--tw-ink); pointer-events: none;
	transition: transform var(--tw-med) var(--tw-ease), right var(--tw-slow) var(--tw-ease); }
.tw-root[data-panel='open'] .gm-purse { right: calc(var(--tw-panel-w) + 2 * var(--tw-3)); }
.tw-root.is-photo .gm-panel { display: none; }
.gm-purse.is-bump { animation: gm-bump 420ms var(--tw-ease); }
@keyframes gm-bump { 30% { transform: scale(1.08); } }
.gm-money { font-family: var(--tw-mono); color: var(--tw-sun); font-weight: 600; }
.gm-cooler { display: flex; align-items: center; gap: var(--tw-2); color: var(--tw-ink-2); font-size: var(--tw-fs-md); }
.gm-cooler-bar { width: calc(64 * var(--tw-u)); height: calc(5 * var(--tw-u)); border-radius: 99px; background: var(--tw-fill-2); overflow: hidden; }
.gm-cooler-bar > span { display: block; height: 100%; width: 0; background: var(--tw-aqua); border-radius: inherit; transition: width var(--tw-med) var(--tw-ease); }
.gm-cooler.is-full .gm-cooler-bar > span { background: var(--tw-coral); }
.gm-fight { position: absolute; left: 50%; bottom: calc(max(calc(72 * var(--tw-u)), 13vh) + calc(58 * var(--tw-u))); transform: translateX(-50%);
	width: calc(360 * var(--tw-u)); padding: var(--tw-3) var(--tw-4); border-radius: var(--tw-r-lg); font: 500 var(--tw-fs-md) var(--tw-font); color: var(--tw-ink);
	opacity: 0; transition: opacity var(--tw-med) var(--tw-ease); pointer-events: none; }
.gm-fight.is-on { opacity: 1; }
.gm-fight-head { display: flex; justify-content: space-between; margin-bottom: var(--tw-2); }
.gm-fight-call { font-weight: 600; letter-spacing: 0.02em; }
.gm-fight-call.is-warn { color: var(--tw-coral); }
.gm-fight-call.is-good { color: var(--tw-aqua); }
.gm-fight-dist { font-family: var(--tw-mono); color: var(--tw-ink-2); }
.gm-tension { position: relative; height: calc(12 * var(--tw-u)); border-radius: 99px; background: var(--tw-fill-2); overflow: hidden; }
.gm-band { position: absolute; top: 0; bottom: 0; background: rgba(var(--tw-aqua-rgb), 0.28); border-left: 1px solid rgba(var(--tw-aqua-rgb), 0.6); border-right: 1px solid rgba(var(--tw-aqua-rgb), 0.6); }
.gm-danger { position: absolute; top: 0; bottom: 0; right: 0; width: 8%; background: rgba(255, 122, 133, 0.35); }
.gm-needle { position: absolute; top: -2px; bottom: -2px; width: 3px; margin-left: -1.5px; border-radius: 2px; background: var(--tw-ink); box-shadow: 0 0 8px rgba(255,255,255,0.6); }
.gm-needle.is-hot { background: var(--tw-coral); box-shadow: 0 0 10px var(--tw-coral); }
.gm-stamina { margin-top: var(--tw-2); display: flex; align-items: center; gap: var(--tw-2); color: var(--tw-ink-3); font-size: var(--tw-fs-sm); }
.gm-stamina-bar { flex: 1; height: calc(4 * var(--tw-u)); border-radius: 99px; background: var(--tw-fill-2); overflow: hidden; }
.gm-stamina-bar > span { display: block; height: 100%; background: var(--tw-sun); }
.gm-bite { position: absolute; left: 50%; top: 42%; transform: translate(-50%, -50%) scale(0.6); font: 800 calc(56 * var(--tw-u)) var(--tw-font);
	color: var(--tw-sun); text-shadow: 0 0 18px rgba(var(--tw-sun-rgb), 0.8), 0 2px 4px rgba(0,0,0,0.5); opacity: 0; pointer-events: none;
	transition: opacity 120ms, transform 200ms var(--tw-ease); }
.gm-bite.is-on { opacity: 1; transform: translate(-50%, -50%) scale(1); }
.gm-cast { position: absolute; left: 50%; top: 58%; transform: translateX(-50%); width: calc(140 * var(--tw-u)); height: calc(5 * var(--tw-u));
	border-radius: 99px; background: var(--tw-fill-2); overflow: hidden; opacity: 0; transition: opacity var(--tw-fast); pointer-events: none; }
.gm-cast.is-on { opacity: 1; }
.gm-cast > span { display: block; height: 100%; width: 0; background: linear-gradient(90deg, var(--tw-aqua), var(--tw-sun)); }
.gm-dot { position: absolute; left: 50%; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 50%; background: rgba(255,255,255,0.7); box-shadow: 0 0 3px rgba(0,0,0,0.6); opacity: 0; pointer-events: none; }
.gm-dot.is-on { opacity: 1; }
.gm-panel { position: absolute; z-index: 60; left: 50%; top: 50%; transform: translate(-50%, -48%); width: calc(420 * var(--tw-u)); max-height: 70vh; display: flex; flex-direction: column;
	padding: var(--tw-4) var(--tw-5); border-radius: var(--tw-r-lg); font: 500 var(--tw-fs-md) var(--tw-font); color: var(--tw-ink);
	opacity: 0; pointer-events: none; transition: opacity var(--tw-med) var(--tw-ease), transform var(--tw-slow) var(--tw-ease); }
.gm-panel.is-open { opacity: 1; pointer-events: auto; transform: translate(-50%, -50%); }
.gm-panel h2 { margin: 0 0 var(--tw-1); font-size: calc(17 * var(--tw-u)); font-weight: 600; }
.gm-panel p.gm-sub { margin: 0 0 var(--tw-3); color: var(--tw-ink-3); font-size: var(--tw-fs-sm); }
.gm-list { overflow: auto; margin: 0 calc(-1 * var(--tw-2)); padding: 0 var(--tw-2); }
.gm-row { display: grid; grid-template-columns: 1fr auto auto auto; gap: var(--tw-3); align-items: center; padding: var(--tw-2) 0; border-bottom: 1px solid var(--tw-line); }
.gm-row .gm-kg, .gm-row .gm-val { font-family: var(--tw-mono); color: var(--tw-ink-2); }
.gm-row .gm-val { color: var(--tw-sun); }
.gm-row small { color: var(--tw-aqua); margin-left: var(--tw-1); }
.gm-empty { color: var(--tw-ink-3); padding: var(--tw-4) 0; text-align: center; }
.gm-foot { display: flex; justify-content: space-between; align-items: center; margin-top: var(--tw-3); gap: var(--tw-3); }
.gm-btn { font: 600 var(--tw-fs-md) var(--tw-font); color: #0b1418; background: var(--tw-aqua); border: 0; border-radius: 999px; padding: var(--tw-2) var(--tw-4); cursor: pointer; }
.gm-btn[disabled] { opacity: 0.4; cursor: default; }
.gm-btn.is-ghost { background: var(--tw-fill-2); color: var(--tw-ink); }
.gm-mini { font: 500 var(--tw-fs-sm) var(--tw-font); color: var(--tw-ink-2); background: var(--tw-fill); border: 1px solid var(--tw-line); border-radius: 999px; padding: 2px var(--tw-2); cursor: pointer; }
.gm-gauge { display: none; align-items: center; gap: var(--tw-2); color: var(--tw-ink-2); font-size: var(--tw-fs-md); }
.gm-gauge.is-on { display: flex; }
.gm-gauge b { font-family: var(--tw-mono); font-weight: 500; color: var(--tw-ink); }
.gm-fuel-bar > span { background: var(--tw-sun); }
.gm-fuel.is-low .gm-fuel-bar > span { background: var(--tw-coral); }
.gm-sonar-dots { letter-spacing: 1px; color: var(--tw-aqua); }
.gm-shop-row { display: grid; grid-template-columns: 1fr auto; gap: var(--tw-3); align-items: center; padding: var(--tw-2) 0; border-bottom: 1px solid var(--tw-line); }
.gm-shop-row small { display: block; color: var(--tw-ink-3); font-size: var(--tw-fs-sm); margin-top: 2px; }
.gm-shop-row .gm-have { color: var(--tw-ink-3); font-size: var(--tw-fs-sm); }
.gm-log { margin-top: var(--tw-3); color: var(--tw-ink-3); font-size: var(--tw-fs-sm); line-height: 1.5; }
.gm-row .gm-cm { font-family: var(--tw-mono); color: var(--tw-ink-3); }
.gm-row.has-cm { grid-template-columns: 1fr auto auto auto auto; }

/* catch card: full screen. The world dims and blurs; the fish lies side-on in its own studio light
   (FishPortrait, a WebGPU canvas) between the name above and the numbers below */
.gm-catch-scrim { position: absolute; inset: 0; pointer-events: none; opacity: 0; visibility: hidden;
	background: radial-gradient(70% 60% at 50% 50%, rgba(10, 22, 34, 0.55) 0%, rgba(4, 9, 15, 0.86) 100%);
	-webkit-backdrop-filter: blur(10px) saturate(0.8); backdrop-filter: blur(10px) saturate(0.8);
	transition: opacity 420ms var(--tw-ease), visibility 0s linear 420ms; }
.gm-catch-scrim.is-on { opacity: 1; visibility: visible; transition: opacity 420ms var(--tw-ease), visibility 0s; }
.gm-catch { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: clamp(6px, 1.4vh, 18px);
	padding: var(--tw-6) var(--tw-edge); color: #f4ead6; font: 500 var(--tw-fs-md) var(--tw-font); text-align: center;
	pointer-events: none; opacity: 0; visibility: hidden; transition: opacity 300ms var(--tw-ease), visibility 0s linear 300ms; }
.gm-catch.is-on { opacity: 1; visibility: visible; transition: opacity 300ms var(--tw-ease), visibility 0s; }
.gm-catch-top, .gm-catch-bottom { display: flex; flex-direction: column; align-items: center; opacity: 0; }
.gm-catch.is-on .gm-catch-top { animation: gm-rise 700ms var(--tw-ease) 120ms forwards; }
.gm-catch.is-on .gm-catch-bottom { animation: gm-rise 700ms var(--tw-ease) 520ms forwards; }
@keyframes gm-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.gm-catch-eyebrow { display: flex; align-items: center; justify-content: center; min-height: calc(26 * var(--tw-u)); margin-bottom: var(--tw-2);
	font-size: var(--tw-fs-sm); font-weight: 700; letter-spacing: 0.32em; text-transform: uppercase; color: rgba(244, 234, 214, 0.62); }
.gm-badge { display: inline-flex; align-items: center; gap: 0.5em; padding: calc(4 * var(--tw-u)) calc(12 * var(--tw-u)); border-radius: 4px;
	letter-spacing: 0.22em; font-weight: 800; transform: scale(2.4) rotate(-8deg); opacity: 0; }
.gm-catch.is-on .gm-badge { animation: gm-stamp 520ms cubic-bezier(0.3, 1.5, 0.5, 1) 900ms forwards; }
.gm-badge.is-record { color: #2a1604; background: linear-gradient(100deg, #f3cf8a 0%, #d9a441 40%, #fff0cf 50%, #d9a441 60%, #f3cf8a 100%); background-size: 250% 100%;
	box-shadow: 0 0 0 2px rgba(42, 22, 4, 0.35) inset, 0 0 26px rgba(217, 164, 65, 0.55); }
.gm-catch.is-on .gm-badge.is-record { animation: gm-stamp 520ms cubic-bezier(0.3, 1.5, 0.5, 1) 900ms forwards, gm-shine 2.6s var(--tw-ease-io) 1.6s infinite; }
.gm-badge.is-new { color: #062420; background: #6fd6c6; box-shadow: 0 0 0 2px rgba(6, 36, 32, 0.3) inset, 0 0 22px rgba(111, 214, 198, 0.45); }
.gm-badge.is-plain { color: rgba(244, 234, 214, 0.8); background: none; box-shadow: inset 0 0 0 1px rgba(244, 234, 214, 0.35); }
@keyframes gm-stamp { 0% { transform: scale(2.4) rotate(-8deg); opacity: 0; } 70% { transform: scale(0.94) rotate(-3deg); opacity: 1; } 100% { transform: scale(1) rotate(-3deg); opacity: 1; } }
@keyframes gm-shine { 0% { background-position: 100% 0; } 100% { background-position: -150% 0; } }
.gm-catch h2 { margin: 0; font-family: 'Caveat Brush', 'Kalam', var(--tw-font); font-weight: 400; font-size: clamp(38px, 6.2vw, 92px); line-height: 1; letter-spacing: 0.01em;
	color: #fbf1dc; text-shadow: 0 2px 0 rgba(0, 0, 0, 0.35), 0 8px 30px rgba(0, 0, 0, 0.45); }
.gm-catch-sci { margin-top: calc(4 * var(--tw-u)); font-family: 'Kalam', var(--tw-font); font-style: italic; color: rgba(244, 234, 214, 0.66); font-size: clamp(13px, 1.3vw, 19px); }
.gm-catch-stage { position: relative; width: min(94vw, 1400px, calc(46vh * 2.4)); aspect-ratio: 2.4 / 1; }
.gm-catch-stage canvas { position: absolute; inset: 0; width: 100%; height: 100%;
	-webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%); mask-image: linear-gradient(90deg, transparent 0%, #000 14%, #000 86%, transparent 100%); }
/* the card owns the screen: the minimap and the settings rail step aside */
.tw-root:has(.gm-catch.is-on) .gm-map, .tw-root:has(.gm-catch.is-on) .tw-rail { opacity: 0; pointer-events: none; transition: opacity 300ms; }
.gm-catch-stage::before { content: ''; position: absolute; left: 12%; right: 12%; bottom: 6%; height: 16%; border-radius: 50%;
	background: radial-gradient(closest-side, rgba(0, 0, 0, 0.5), transparent); opacity: 0; }
.gm-catch.is-on .gm-catch-stage::before { animation: gm-fade 900ms var(--tw-ease) 350ms forwards; }
@keyframes gm-fade { to { opacity: 1; } }
.gm-splash { position: absolute; left: 50%; top: 52%; width: 0; height: 0; pointer-events: none; }
.gm-splash i { position: absolute; left: 0; top: 0; width: var(--s); height: var(--s); margin: calc(var(--s) / -2); border-radius: 50%;
	background: radial-gradient(circle at 35% 35%, rgba(255, 255, 255, 0.95), rgba(190, 235, 245, 0.55) 55%, transparent 72%); opacity: 0; }
.gm-catch.is-on .gm-splash i { animation: gm-drop 1100ms cubic-bezier(0.2, 0.7, 0.3, 1) var(--d) forwards; }
@keyframes gm-drop { 0% { opacity: 0; transform: translate(0, 0) scale(0.4); } 12% { opacity: 1; }
	100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(1); } }
.gm-catch-stats { display: flex; justify-content: center; gap: clamp(8px, 1.6vw, 22px); margin-top: var(--tw-2); }
.gm-stat { min-width: clamp(96px, 11vw, 150px); padding: calc(10 * var(--tw-u)) calc(16 * var(--tw-u)) calc(9 * var(--tw-u)); border-radius: 6px;
	background: linear-gradient(180deg, rgba(232, 220, 192, 0.12), rgba(232, 220, 192, 0.05)); box-shadow: inset 0 0 0 1px rgba(214, 180, 110, 0.38), 0 10px 30px rgba(0, 0, 0, 0.25); }
.gm-stat span { display: block; font-size: var(--tw-fs-xs); font-weight: 700; letter-spacing: 0.22em; text-transform: uppercase; color: rgba(222, 190, 125, 0.9); }
.gm-stat b { display: block; margin-top: calc(4 * var(--tw-u)); font: 600 clamp(20px, 2.2vw, 32px) var(--tw-mono); color: #fbf1dc; white-space: nowrap; }
.gm-stat b small { font-size: 0.55em; font-weight: 500; color: rgba(244, 234, 214, 0.7); margin-left: 0.2em; }
.gm-stat i { display: block; white-space: nowrap; font-style: normal; font-family: var(--tw-mono); font-size: var(--tw-fs-sm); color: rgba(244, 234, 214, 0.5); margin-top: 2px; }
.gm-stat.is-value b { color: #f0c46a; }
.gm-catch-note { margin-top: var(--tw-3); min-height: 1.4em; color: rgba(244, 234, 214, 0.78); font-family: 'Kalam', var(--tw-font); font-size: clamp(14px, 1.25vw, 19px); line-height: 1.4; }
.gm-catch-note b { color: #f0c46a; font-weight: 700; }
.gm-catch-note.is-warn { color: #ff9a8a; }
.gm-catch-foot { display: flex; align-items: center; justify-content: center; gap: var(--tw-2); margin-top: var(--tw-3); color: rgba(244, 234, 214, 0.5); font-size: var(--tw-fs-sm); }
.gm-catch-foot kbd { font: 600 var(--tw-fs-xs) var(--tw-mono); color: #f4ead6; padding: 2px calc(6 * var(--tw-u)); border-radius: 4px; border: 1px solid rgba(244, 234, 214, 0.3); background: rgba(244, 234, 214, 0.08); }
.gm-catch-timer { width: calc(80 * var(--tw-u)); height: 2px; margin-left: var(--tw-2); border-radius: 2px; background: rgba(244, 234, 214, 0.15); overflow: hidden; }
.gm-catch-timer > span { display: block; height: 100%; width: 100%; background: rgba(244, 234, 214, 0.55); transform-origin: 0 50%; }
.gm-catch.is-on .gm-catch-timer > span { animation: gm-timer var(--gm-catch-ms, 9000ms) linear forwards; }
@keyframes gm-timer { from { transform: scaleX(1); } to { transform: scaleX(0); } }
@media (prefers-reduced-motion: reduce) {
	.gm-catch.is-on .gm-catch-top, .gm-catch.is-on .gm-catch-bottom { animation: none; opacity: 1; }
	.gm-catch.is-on .gm-badge, .gm-catch.is-on .gm-badge.is-record { animation: none; transform: rotate(-3deg); opacity: 1; }
	.gm-catch.is-on .gm-splash i { animation: none; }
}
@media (max-width: 640px) {
	.gm-catch-stage { width: 96vw; }
	.gm-catch-stats { gap: 6px; }
	.gm-stat { min-width: 0; padding: 8px 10px; }
}
`,Af=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.innerHTML=n),r},jf=class{constructor(e,t){this.ui=e,this.game=t;let n=Af(`style`);n.textContent=kf,document.head.append(n),this.purse=Af(`div`,`gm-purse tw-glass`,`<span class="gm-money">$0</span><span class="gm-cooler"><span class="gm-cooler-label">保冷箱</span><span class="gm-cooler-bar"><span></span></span><span class="gm-cooler-kg">0 / 30 kg</span></span><span class="gm-gauge gm-fuel"><span>油量</span><span class="gm-cooler-bar gm-fuel-bar"><span></span></span><b class="gm-fuel-l">40 L</b></span><span class="gm-gauge gm-sonar"><span>探魚器</span><b class="gm-sonar-d">0 m</b><span class="gm-sonar-dots"></span></span>`),this.fuelEl=this.purse.querySelector(`.gm-fuel`),this.fuelBar=this.purse.querySelector(`.gm-fuel-bar > span`),this.fuelL=this.purse.querySelector(`.gm-fuel-l`),this.sonarEl=this.purse.querySelector(`.gm-sonar`),this.sonarD=this.purse.querySelector(`.gm-sonar-d`),this.sonarDots=this.purse.querySelector(`.gm-sonar-dots`),this.moneyEl=this.purse.querySelector(`.gm-money`),this.coolerEl=this.purse.querySelector(`.gm-cooler`),this.coolerBar=this.purse.querySelector(`.gm-cooler-bar > span`),this.coolerKg=this.purse.querySelector(`.gm-cooler-kg`),this.coolerLabel=this.purse.querySelector(`.gm-cooler-label`),this.fight=Af(`div`,`gm-fight tw-glass`,`
			<div class="gm-fight-head"><span class="gm-fight-call">上鉤了！</span><span class="gm-fight-dist">0 m</span></div>
			<div class="gm-tension"><span class="gm-band"></span><span class="gm-danger"></span><span class="gm-needle"></span></div>
			<div class="gm-stamina"><span>魚的體力</span><span class="gm-stamina-bar"><span></span></span></div>`),this.fCall=this.fight.querySelector(`.gm-fight-call`),this.fDist=this.fight.querySelector(`.gm-fight-dist`),this.fBand=this.fight.querySelector(`.gm-band`),this.fNeedle=this.fight.querySelector(`.gm-needle`),this.fStam=this.fight.querySelector(`.gm-stamina-bar > span`),this.bite=Af(`div`,`gm-bite`,`!`),this.cast=Af(`div`,`gm-cast`,`<span></span>`),this.castBar=this.cast.firstChild,this.dot=Af(`div`,`gm-dot`),this.catchScrim=Af(`div`,`gm-catch-scrim`),this.catchCard=Af(`div`,`gm-catch tw-glass`),this.catchOpen=!1,(e.hud||e.root).append(this.catchScrim,this.purse,this.fight,this.bite,this.cast,this.dot,this.catchCard),this.inv=Af(`div`,`gm-panel tw-glass tw-interactive`),this.stand=Af(`div`,`gm-panel tw-glass tw-interactive`),e.root.append(this.inv,this.stand),this.invOpen=!1,this.standOpen=!1,this._last={},t.state.onChange(()=>this.refresh()),this.refresh(),typeof window<`u`&&(window.__fishThumb=e=>{try{return this.portrait||=new Df,this.portrait.thumbnail(e)}catch(e){return console.warn(`fish thumbnail unavailable`,e),Promise.resolve(null)}})}toast(e,t){this.ui.toast(e,t)}refresh(){let e=this.game.state,t=e.stats;this.moneyEl.textContent=`$${e.money.toLocaleString()}`;let n=e.holdKg;this.coolerLabel.textContent=e.upgrades.hold>0?`魚艙`:`保冷箱`,this.coolerKg.textContent=`${n.toFixed(1)} / ${t.holdKg} kg`,this.coolerBar.style.width=`${Math.min(100,n/t.holdKg*100)}%`,this.coolerEl.classList.toggle(`is-full`,n>t.holdKg*.9),this._last.money!==void 0&&this._last.money!==e.money&&(this.purse.classList.remove(`is-bump`),this.purse.offsetWidth,this.purse.classList.add(`is-bump`)),this._last.money=e.money,this.invOpen&&this.renderInventory(),this.standOpen&&(this.vendor&&this.vendor.kind===`shop`?this.renderShop():this.renderStand())}update({fight:e,casting:t,power:n,bite:r,aiming:i,fuel:a=null,sonar:o=null}){if(this.fuelEl.classList.toggle(`is-on`,!!a),a&&(this.fuelBar.style.width=`${a.litres/a.tank*100}%`,this.fuelL.textContent=`${a.litres.toFixed(0)} L`,this.fuelEl.classList.toggle(`is-low`,a.litres<a.tank*.15)),this.sonarEl.classList.toggle(`is-on`,!!o),o){this.sonarD.textContent=`${o.depth.toFixed(1)} m`;let e=Math.round(o.fish*4);this.sonarDots.textContent=`●`.repeat(e)+`○`.repeat(4-e)}if(this.fight.classList.toggle(`is-on`,!!e),e){let t=Math.min(e.tension,1.05);this.fNeedle.style.left=`${t/1.05*100}%`,this.fNeedle.classList.toggle(`is-hot`,e.tension>e.band[1]),this.fBand.style.left=`${e.band[0]/1.05*100}%`,this.fBand.style.width=`${(e.band[1]-e.band[0])/1.05*100}%`,this.fStam.style.width=`${e.stamina*100}%`,this.fDist.textContent=`${e.distance.toFixed(1)} m`;let n=`收線`,r=``;e.tension>.88?(n=`放鬆一點！`,r=`is-warn`):e.surge>.55?(n=`牠在衝！`,r=`is-warn`):e.tension<.15?(n=`線鬆了！`,r=`is-warn`):e.tension>=e.band[0]&&e.tension<=e.band[1]&&(n=`張力剛好`,r=`is-good`),this.fCall.textContent=n,this.fCall.className=`gm-fight-call `+r}this.bite.classList.toggle(`is-on`,!!r),this.cast.classList.toggle(`is-on`,!!t),t&&(this.castBar.style.width=`${n*100}%`),this.dot.classList.toggle(`is-on`,!!i&&!this.invOpen&&!this.standOpen)}showCatch(e,t=9e3){let n=mu[e.species],r=e.cm/2.54,i=e.kg*2.20462,a=e.record?`<span class="gm-badge is-record">★ 新紀錄</span>`:e.newSpecies?`<span class="gm-badge is-new">新物種</span>`:`<span class="gm-badge is-plain">釣獲</span>`,o;o=e.kept?e.record?`<div class="gm-catch-note">先前最佳 <b>${e.prevBestKg.toFixed(2)} kg</b> · ${e.prevBestCm} cm。刷新了 ${(e.kg-e.prevBestKg).toFixed(2)} kg。</div>`:e.newSpecies?`<div class="gm-catch-note">圖鑑裡的第一隻。</div>`:`<div class="gm-catch-note">你的最佳紀錄：${e.prevBestKg.toFixed(2)} kg · ${e.prevBestCm} cm</div>`:`<div class="gm-catch-note is-warn">${this.game.state.upgrades.hold>0?`魚艙`:`保冷箱`}放不下了 · 你把牠放走了</div>`;let s=``;for(let e=0;e<26;e++){let t=e/26*Math.PI*2+Math.random()*.3,n=90+Math.random()*260;s+=`<i style="--s:${(4+Math.random()*12).toFixed(1)}px;--x:${(Math.cos(t)*n*1.8).toFixed(0)}px;--y:${(Math.sin(t)*n*.55-40).toFixed(0)}px;--d:${(250+Math.random()*220).toFixed(0)}ms"></i>`}let c=this.catchCard;c.style.setProperty(`--gm-catch-ms`,`${t}ms`),c.innerHTML=`
			<div class="gm-catch-top">
				<div class="gm-catch-eyebrow">${a}</div>
				<h2>${n.name}</h2>
				<div class="gm-catch-sci">${n.sci||``}</div>
			</div>
			<div class="gm-catch-stage"><canvas></canvas><div class="gm-splash">${s}</div></div>
			<div class="gm-catch-bottom">
				<div class="gm-catch-stats">
					<div class="gm-stat"><span>長度</span><b>${e.cm}<small>cm</small></b><i>${r.toFixed(1)} in</i></div>
					<div class="gm-stat"><span>重量</span><b>${e.kg<1?e.kg.toFixed(2):e.kg.toFixed(1)}<small>kg</small></b><i>${i.toFixed(1)} lb</i></div>
					<div class="gm-stat is-value"><span>價值</span><b>$${e.value}</b><i>${e.kept?`已放進保冷箱`:`已放走`}</i></div>
				</div>
				${o}
				<div class="gm-catch-foot"><kbd>點擊</kbd>或<kbd>E</kbd> 繼續<span class="gm-catch-timer"><span></span></span></div>
			</div>`,c.classList.remove(`is-on`),c.offsetWidth,c.classList.add(`is-on`),this.catchScrim.classList.add(`is-on`),this.catchOpen=!0;try{this.portrait||=new Df,this.portrait.attach(c.querySelector(`.gm-catch-stage canvas`))&&this.portrait.show(e.species,e.kg)}catch(e){console.warn(`fish portrait unavailable`,e)}}hideCatch(){this.catchCard.classList.remove(`is-on`),this.catchScrim.classList.remove(`is-on`),this.catchOpen=!1,this.portrait&&this.portrait.detach()}toggleInventory(e){this.invOpen=e??!this.invOpen,this.invOpen&&(this.closeStand(),this.renderInventory(),Mf()),this.inv.classList.toggle(`is-open`,this.invOpen)}renderInventory(){let e=this.game.state,t=e.inventory.map(e=>`<div class="gm-row has-cm"><span>${mu[e.species].name}${e.record?`<small>紀錄</small>`:``}</span><span class="gm-cm">${e.cm??Math.round(_u(e.species,e.kg))} cm</span><span class="gm-kg">${e.kg.toFixed(2)} kg</span><span class="gm-val">$${e.value}</span><button class="gm-mini" data-release="${e.id}">放生</button></div>`).join(``),n=Object.entries(e.log).filter(([e])=>mu[e]).map(([e,t])=>`${mu[e].name}: 釣過 ${t.count} 隻，最佳 ${t.bestKg.toFixed(2)} kg · ${t.bestCm??Math.round(_u(e,t.bestKg))} cm`).join(`<br>`);this.inv.innerHTML=`
			<h2>${e.upgrades.hold>0?`魚艙`:`保冷箱`}</h2>
			<p class="gm-sub">${e.inventory.length} 條魚 · ${e.holdKg.toFixed(1)} / ${e.stats.holdKg} kg · 價值 $${e.holdValue}</p>
			<div class="gm-list">${t||`<div class="gm-empty">還沒有魚。去碼頭、沙灘或船上拋竿吧。</div>`}</div>
			${n?`<div class="gm-log"><b>漁獲圖鑑</b><br>${n}</div>`:``}
			<div class="gm-foot"><span class="gm-sub">去碼頭邊的魚攤賣魚</span><button class="gm-btn is-ghost" data-close>關閉（I）</button></div>`,this.inv.querySelector(`[data-close]`).onclick=()=>this.toggleInventory(!1);for(let t of this.inv.querySelectorAll(`[data-release]`))t.onclick=()=>e.release(Number(t.dataset.release))}openStand(e){this.standOpen=!0,this.vendor=e,this.toggleInventory(!1),e.kind===`shop`?this.renderShop():this.renderStand(),this.stand.classList.add(`is-open`),Mf()}closeStand(){this.standOpen=!1,this.stand.classList.remove(`is-open`)}renderStand(){let e=this.game.state,t=this.vendor||{name:`收魚商`},n=e.inventory.map(e=>`<div class="gm-row has-cm"><span>${mu[e.species].name}</span><span class="gm-cm">${e.cm??Math.round(_u(e.species,e.kg))} cm</span><span class="gm-kg">${e.kg.toFixed(2)} kg</span><span class="gm-val">$${e.value}</span><button class="gm-mini" data-sell="${e.id}">賣掉</button></div>`).join(``);this.stand.innerHTML=`
			<h2>${t.name}</h2>
			<p class="gm-sub">${e.inventory.length?t.greeting||`來看看你釣到了什麼。`:t.idle||`釣到魚再回來吧。`}</p>
			<div class="gm-list">${n||`<div class="gm-empty">你的保冷箱是空的。</div>`}</div>
			<div class="gm-foot"><button class="gm-btn is-ghost" data-close>離開（E）</button><button class="gm-btn" data-all ${e.inventory.length?``:`disabled`}>全部賣掉 · $${e.holdValue}</button></div>`,this.stand.querySelector(`[data-close]`).onclick=()=>this.closeStand(),this.stand.querySelector(`[data-all]`).onclick=()=>this.game.sellAll();for(let e of this.stand.querySelectorAll(`[data-sell]`))e.onclick=()=>this.game.sell([Number(e.dataset.sell)])}};jf.prototype.renderShop=function(){let e=this.game.state,t=this.vendor,n=Object.entries(Tu).map(([t,n])=>{let r=n.levels[e.upgrades[t]|0],i=Ou(e.upgrades,t),a=i?`<button class="gm-btn" data-buy="${t}" ${i.cost>e.money?`disabled`:``}>$${i.cost}</button>`:`<span class="gm-have">已是最高階</span>`;return`<div class="gm-shop-row"><span>${n.name}: ${i?i.label:r.label}<small>目前：${r.label}</small></span>${a}</div>`}).join(``),r=e.stats.fuelL-e.fuelL,i=`<div class="gm-shop-row"><span>柴油 · $${Eu.toFixed(2)} / L<small>油箱：${e.fuelL.toFixed(0)} / ${e.stats.fuelL} 公升</small></span>${r>.5?`<button class="gm-btn" data-fuel ${e.money<1.5?`disabled`:``}>加滿 · $${e.refuelCost()}</button>`:`<span class="gm-have">已加滿</span>`}</div>`;this.stand.innerHTML=`
		<h2>${t.name}</h2>
		<p class="gm-sub">${t.greeting} · 你有 $${e.money.toLocaleString()}</p>
		<div class="gm-list">${i}${n}</div>
		<div class="gm-foot"><span class="gm-sub">升級立即生效</span><button class="gm-btn is-ghost" data-close>離開（E）</button></div>`,this.stand.querySelector(`[data-close]`).onclick=()=>this.closeStand();for(let e of this.stand.querySelectorAll(`[data-buy]`))e.onclick=()=>this.game.buy(e.dataset.buy);let a=this.stand.querySelector(`[data-fuel]`);a&&(a.onclick=()=>this.game.refuel())};function Mf(){try{document.pointerLockElement&&document.exitPointerLock&&document.exitPointerLock()}catch{}}var Nf=640,Pf=1280,Ff=-640,If=-180-Pf/2,Lf=Nf/Pf,Rf=48,zf=`
.gm-map { position: absolute; right: var(--tw-edge); bottom: var(--tw-edge); width: calc(184 * var(--tw-u)); height: calc(184 * var(--tw-u));
	border-radius: 50%; padding: calc(5 * var(--tw-u)); pointer-events: none;
	transition: right var(--tw-slow) var(--tw-ease), opacity var(--tw-med) var(--tw-ease); }
.tw-root[data-panel='open'] .gm-map { right: calc(var(--tw-panel-w) + 2 * var(--tw-3)); }
.gm-map-view { position: relative; width: 100%; height: 100%; border-radius: 50%; overflow: hidden; background: #0b2c48;
	box-shadow: inset 0 0 0 1px rgba(255,255,255,0.08), inset 0 0 18px rgba(0,0,0,0.45); }
.gm-map-view canvas { position: absolute; left: 0; top: 0; width: ${Nf}px; height: ${Nf}px; transform-origin: 0 0; image-rendering: auto; }
.gm-map-vig { position: absolute; inset: 0; border-radius: 50%; pointer-events: none;
	background: radial-gradient(circle at 50% 50%, transparent 58%, rgba(4, 12, 20, 0.45) 100%); }
.gm-map-marks { position: absolute; inset: 0; }
.gm-mk { position: absolute; left: 0; top: 0; width: 0; height: 0; }
.gm-mk > i { position: absolute; left: 0; top: 0; display: grid; place-items: center; width: calc(20 * var(--tw-u)); height: calc(20 * var(--tw-u));
	margin: calc(-10 * var(--tw-u)) 0 0 calc(-10 * var(--tw-u)); border-radius: 50%; font: 700 calc(10 * var(--tw-u)) var(--tw-font); font-style: normal;
	color: #0b1418; box-shadow: 0 1px 3px rgba(0,0,0,0.55), 0 0 0 1.5px rgba(255,255,255,0.85); }
.gm-mk > i svg { width: 64%; height: 64%; }
.gm-mk.is-joe > i { background: var(--tw-sun); }
.gm-mk.is-marta > i { background: var(--tw-aqua); }
.gm-mk.is-boat > i { background: #f2efe6; }
.gm-mk > b { position: absolute; left: 0; top: 0; width: 0; height: 0; border-left: calc(5 * var(--tw-u)) solid transparent; border-right: calc(5 * var(--tw-u)) solid transparent;
	border-bottom: calc(7 * var(--tw-u)) solid rgba(255,255,255,0.9); margin: calc(-19 * var(--tw-u)) 0 0 calc(-5 * var(--tw-u)); transform-origin: calc(5 * var(--tw-u)) calc(19 * var(--tw-u)); display: none; }
.gm-mk.is-edge > b { display: block; }
.gm-mk.is-edge > i { transform: scale(0.82); }
.gm-mk.is-hot > i { animation: gm-map-pulse 1.3s var(--tw-ease-io) infinite; }
@keyframes gm-map-pulse { 0%, 100% { box-shadow: 0 1px 3px rgba(0,0,0,0.55), 0 0 0 1.5px rgba(255,255,255,0.85), 0 0 0 0 rgba(255,255,255,0.6); }
	60% { box-shadow: 0 1px 3px rgba(0,0,0,0.55), 0 0 0 1.5px rgba(255,255,255,0.85), 0 0 0 calc(10 * var(--tw-u)) rgba(255,255,255,0); } }
.gm-map-me { position: absolute; left: 50%; top: 50%; width: 0; height: 0; }
.gm-map-me svg { position: absolute; width: calc(18 * var(--tw-u)); height: calc(18 * var(--tw-u)); left: calc(-9 * var(--tw-u)); top: calc(-10 * var(--tw-u));
	filter: drop-shadow(0 1px 2px rgba(0,0,0,0.6)); }
.gm-map-n { position: absolute; left: 0; top: 0; width: calc(14 * var(--tw-u)); height: calc(14 * var(--tw-u)); margin: calc(-7 * var(--tw-u)) 0 0 calc(-7 * var(--tw-u));
	border-radius: 50%; display: grid; place-items: center; font: 700 calc(9 * var(--tw-u)) var(--tw-font); color: #0b1418; background: rgba(255,255,255,0.9);
	box-shadow: 0 1px 2px rgba(0,0,0,0.5); }
.gm-map-fish { position: absolute; left: 0; top: 0; width: 0; height: 0; opacity: 0; transition: opacity 600ms var(--tw-ease); }
.gm-map-fish.is-on { opacity: 0.9; }
.gm-map-fish > i { position: absolute; left: calc(-12 * var(--tw-u)); top: calc(-12 * var(--tw-u)); width: calc(24 * var(--tw-u)); height: calc(24 * var(--tw-u));
	border-radius: 50%; border: 1.5px solid rgba(var(--tw-aqua-rgb), 0.9); animation: gm-map-ring 2.2s var(--tw-ease-io) infinite; }
.gm-map-fish > i + i { animation-delay: -1.1s; }
@keyframes gm-map-ring { 0% { transform: scale(0.45); } 100% { transform: scale(1.15); border-color: rgba(var(--tw-aqua-rgb), 0); } }
.gm-map-label { position: absolute; left: 50%; bottom: calc(-2 * var(--tw-u)); transform: translate(-50%, 100%); padding-top: calc(4 * var(--tw-u));
	font: 500 var(--tw-fs-xs) var(--tw-mono); color: var(--tw-ink-3); white-space: nowrap; text-shadow: 0 1px 2px rgba(0,0,0,0.7); display: none; }
/* short windows: the settings rail (right, vertically centred) reaches down to the corner */
@media (max-height: 860px) { .gm-map { right: calc(var(--tw-edge) + 58 * var(--tw-u)); } }
@media (max-width: 640px) { .gm-map { width: calc(128 * var(--tw-u)); height: calc(128 * var(--tw-u)); } }
/* 手機/觸控：小地圖縮小放右上、不擋搖桿與按鈕（金錢 HUD 左移讓位），點按放大/縮小；層級低於觸控按鈕 */
@media (pointer: coarse) {
	.gm-map { right: 10px; left: auto; top: 10px; bottom: auto; width: 110px; height: 110px; padding: 3px;
		opacity: 0.88; z-index: 5; pointer-events: auto; transition: width 250ms var(--tw-ease), height 250ms var(--tw-ease), opacity 250ms; }
	.tw-root[data-panel='open'] .gm-map { right: 10px; }
	.gm-map.is-big { width: min(62vmin, 300px); height: min(62vmin, 300px); opacity: 0.96; }
}
/* 任何面板打開（設定/商店/魚簍圖鑑/操作說明）小地圖自動隱藏、關閉恢復，不擋面板與關閉鈕 */
.tw-root[data-panel='open'] .gm-map,
.tw-root:has(.gm-panel.is-open) .gm-map,
.tw-root:has(.tw-help.is-on) .gm-map { opacity: 0 !important; pointer-events: none !important; }
@media (prefers-reduced-motion: reduce) { .gm-mk.is-hot > i, .gm-map-fish > i { animation: none; } }
`,Bf={fish:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 12c3-4 7-6 11-6 3 0 5 2 7 4l-2 2 2 2c-2 2-4 4-7 4-4 0-8-2-11-6Zm12-1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4Z"/></svg>`,anchor:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="5" r="2"/><path d="M12 7v13M7 11h10M4 14c1 4 4 6 8 6s7-2 8-6"/></svg>`,boat:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v9H6l6-9Zm1 2 5 7h-5V5ZM3 14h18l-3 5H6l-3-5Z"/></svg>`},Vf=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.innerHTML=n),r},Hf=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Uf=e=>Math.min(1,Math.max(0,e)),Wf=(e,t,n)=>{let r=Uf((n-e)/(t-e));return r*r*(3-2*r)},Gf={deep:[12,44,78],mid:[22,104,150],shallow:[62,186,190],foam:[186,232,226],grassSea:[34,110,108],rubble:[30,84,104],sand:[232,216,172],wet:[206,190,150],grass:[128,160,88],scrub:[88,128,64],forest:[52,92,50],rock:[132,134,126],path:[205,182,136],scarp:[176,146,104],pad:[196,184,162]},Kf=class{constructor(e,t){this.game=t;let n=Vf(`style`);n.textContent=zf,document.head.append(n),this.el=Vf(`div`,`gm-map tw-glass`,`<div class="gm-map-view"><canvas width="${Nf}" height="${Nf}"></canvas><div class="gm-map-vig"></div>
			<div class="gm-map-marks"></div>
			<div class="gm-map-me"><svg viewBox="0 0 24 24"><path d="M12 2 20 21 12 16.5 4 21Z" fill="#fff" stroke="#0b1418" stroke-width="1.4" stroke-linejoin="round"/></svg></div></div>`),this.el.setAttribute(`aria-hidden`,`true`),this.view=this.el.querySelector(`.gm-map-view`),this.canvas=this.el.querySelector(`canvas`),this.marks=this.el.querySelector(`.gm-map-marks`),e.append(this.el),this.el.addEventListener(`click`,()=>this.el.classList.toggle(`is-big`)),this.el.addEventListener(`touchstart`,e=>e.stopPropagation(),{passive:!0});let r=(e,t)=>{let n=Vf(`div`,`gm-mk is-`+e,`<b></b><i>${t}</i>`);return this.marks.append(n),{el:n,arrow:n.firstChild}};this.markers=[{id:`joe`,...r(`joe`,Bf.fish),pos:()=>({x:Id.x,z:Id.z})},{id:`marta`,...r(`marta`,Bf.anchor),pos:()=>({x:qd.x,z:qd.z})},{id:`boat`,...r(`boat`,Bf.boat),pos:()=>{let e=t.app.boatCtl;return e?{x:e.position.x,z:e.position.z}:null},hideWhen:()=>{let e=t.app.player;return e.mode===`boat`||e.mode===`deck`}}],this.north=Vf(`div`,`gm-map-n`,`北`),this.marks.append(this.north),this.fish=[Vf(`div`,`gm-map-fish`,`<i></i><i></i>`),Vf(`div`,`gm-map-fish`,`<i></i><i></i>`)],this.fish.forEach(e=>this.marks.prepend(e)),this._fishPts=[],this._fishT=0,this.radiusM=110,this._hot=new Set,this._size=0,this._bake={row:0,ctx:this.canvas.getContext(`2d`),img:null,h:null,done:!1},this._bake.img=this._bake.ctx.createImageData(Nf,Nf),this._bake.h=new Float32Array(Nf*Nf),this._viewSize=-1,typeof ResizeObserver<`u`&&(this._ro=new ResizeObserver(()=>{this._viewSize=this.view.clientWidth}),this._ro.observe(this.view))}_setStyle(e,t,n){let r=`__gm_`+t;e[r]!==n&&(e[r]=n,e.style[t]=n)}_toggle(e,t,n){let r=`__gm_c_`+t;e[r]!==n&&(e[r]=n,e.classList.toggle(t,n))}highlight(e=[]){this._hot=new Set(e);for(let e of this.markers)this._toggle(e.el,`is-hot`,this._hot.has(e.id))}_bakeStep(){let e=this._bake;if(e.done)return;let t=this.game.app.terrainData,n=t.res,r=t.texel,i=t.origin,a=(e,t)=>{let a=Math.floor((e-i)/r),o=Math.floor((t-i)/r);return a<0||o<0||a>=n||o>=n?-1:o*n+a},o=e.img.data,s=Math.min(Nf,e.row+Rf);for(let n=e.row;n<s;n++)for(let r=0;r<Nf;r++){let i=Ff+(r+.5)/Lf,s=If+(n+.5)/Lf,c=t.heightAt(i,s);e.h[n*Nf+r]=c;let l=a(i,s),u;if(c<0){let e=-c;u=e<6?Hf(Gf.shallow,Gf.mid,Wf(.3,6,e)):Hf(Gf.mid,Gf.deep,Wf(6,40,e)),l>=0&&(u=Hf(u,Gf.grassSea,t.seagrass[l]/255*.55),u=Hf(u,Gf.rubble,t.rubble[l]/255*.6)),u=Hf(u,Gf.foam,Wf(.5,0,e)*.45)}else{let e=l>=0?t.rock[l]:0,n=l>=0?t.sand[l]/255:0;u=Hf(Gf.grass,Gf.scrub,Wf(4,16,c)),u=Hf(u,Gf.forest,Wf(12,40,c)),u=Hf(u,Gf.sand,Math.max(n,Wf(1.6,.4,c))),u=Hf(u,Gf.wet,Wf(.5,0,c)*.6),u=Hf(u,Gf.rock,Wf(.35,.7,e)),l>=0&&(u=Hf(u,Gf.path,t.path[l]/255*.85),u=Hf(u,Gf.scarp,t.scarp[l]/255*.5));let r=2.5,a=(t.heightAt(i+r,s)-t.heightAt(i-r,s))/(2*r),o=(t.heightAt(i,s+r)-t.heightAt(i,s-r))/(2*r),d=.7+.45*Uf((-a*-.6+-o*-.6+.53)/Math.sqrt(a*a+o*o+1)/.53);u=[u[0]*d,u[1]*d,u[2]*d]}let d=(n*Nf+r)*4;o[d]=u[0],o[d+1]=u[1],o[d+2]=u[2],o[d+3]=255}if(e.row=s,e.row<Nf)return;for(let t=1;t<639;t++)for(let n=1;n<639;n++){let r=t*Nf+n;if(e.h[r]>=0&&(e.h[r-1]<0||e.h[r+1]<0||e.h[r-Nf]<0||e.h[r+Nf]<0)){let e=r*4;o[e]=o[e]*.3+171.5,o[e+1]=o[e+1]*.3+168.7,o[e+2]=o[e+2]*.3+159.6}}let c=e.ctx;c.putImageData(e.img,0,0);let l=(e,t)=>[(e-Ff)*Lf,(t-If)*Lf];c.fillStyle=`rgb(${Gf.pad.join(`,`)})`;for(let e of t.pads||[]){let[t,n]=l(e.x,e.z),r=Math.max(1.5,e.radius*.8*Lf);c.fillRect(t-r,n-r,2*r,2*r)}let u=Sa.pier;c.fillStyle=`#d9c7a0`,c.strokeStyle=`rgba(40, 30, 20, 0.55)`,c.lineWidth=.6;let[d,f]=l(u.x-Math.max(u.width,3)/2,u.zStart),[p,m]=l(u.x+Math.max(u.width,3)/2,u.zEnd);c.fillRect(d,f,p-d,m-f),c.strokeRect(d,f,p-d,m-f);let[h,g]=l(u.x-u.headWidth/2,u.zEnd-u.headDepth),[_,v]=l(u.x+u.headWidth/2,u.zEnd);c.fillRect(h,g,_-h,v-g),c.strokeRect(h,g,_-h,v-g),e.done=!0,e.img=null}update(e){this._bakeStep();let t=this.game.app,n=t.camera,r=t.player;(this._viewSize<0||!this._ro)&&(this._viewSize=this.view.clientWidth);let i=this._viewSize;if(!i)return;let a=i/2,o=n.matrixWorld.elements,s=-o[8],c=-o[10],l=Math.hypot(s,c);l<1e-4?(s=0,c=-1):(s/=l,c/=l);let u=-c,d=s,f=n.position.x,p=n.position.z,m=r.mode===`boat`||r.mode===`deck`||r.mode===`swim`?240:110;this.radiusM+=(m-this.radiusM)*(1-Math.exp(-e*1.5));let h=a/this.radiusM,g=-Math.PI/2-Math.atan2(c,s),_=h/Lf;this._setStyle(this.canvas,`transform`,`translate(${a}px, ${a}px) rotate(${g}rad) scale(${_}) translate(${-(f-Ff)*Lf}px, ${-(p-If)*Lf}px)`);let v=(e,t,n,r,i)=>{let o=(t*u+n*d)*h,l=-(t*s+n*c)*h,f=Math.hypot(o,l),p=a-r,m=f>p;return m&&(o*=p/f,l*=p/f),this._setStyle(e,`transform`,`translate(${a+o}px, ${a+l}px)`),i&&m&&this._setStyle(i,`transform`,`rotate(${Math.atan2(o,-l)}rad)`),m};for(let e of this.markers){let t=e.pos(),n=!t||e.hideWhen&&e.hideWhen();if(this._setStyle(e.el,`display`,n?`none`:``),n)continue;let r=v(e.el,t.x-f,t.z-p,12,e.arrow);this._toggle(e.el,`is-edge`,r)}v(this.north,0,-1e6,9);let y=this.game.state.stats.finder;this._fishT-=e,y&&this._fishT<=0&&(this._fishT=1.5,this._fishPts=this._richest(f,p,this.radiusM*.85));for(let e=0;e<this.fish.length;e++){let t=y?this._fishPts[e]:null;this._toggle(this.fish[e],`is-on`,!!t),t&&v(this.fish[e],t.x-f,t.z-p,14)}}_richest(e,t,n){let r=this.game,i=r.app.terrainData,a=[];for(let o=1;o<=3;o++)for(let s=0;s<12;s++){let c=s/12*Math.PI*2+o*.4,l=n*o/3,u=e+Math.cos(c)*l,d=t+Math.sin(c)*l,f=-i.heightAt(u,d);if(f<1)continue;let p=r.habitatAtPoint(u,d,f),m=0;for(let e in p)m+=p[e];m>.7&&a.push({x:u,z:d,rich:m})}a.sort((e,t)=>t.rich-e.rich);let o=[];for(let e of a)if(o.every(t=>Math.hypot(t.x-e.x,t.z-e.z)>25)&&(o.push(e),o.length===2))break;return o}},qf=`tidewater.guide`,Jf=`
.gm-guide { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; opacity: 0; visibility: hidden;
	background: radial-gradient(70% 70% at 50% 50%, rgba(4, 10, 16, 0.2), rgba(4, 10, 16, 0.55));
	transition: opacity 420ms var(--tw-ease), visibility 0s linear 420ms; }
.gm-guide.is-on { opacity: 1; visibility: visible; pointer-events: auto; transition: opacity 420ms var(--tw-ease), visibility 0s; }
.gm-guide-card { width: min(calc(480 * var(--tw-u)), calc(100vw - 2 * var(--tw-edge))); padding: var(--tw-5) var(--tw-5) var(--tw-4); border-radius: var(--tw-r-lg);
	color: var(--tw-ink); font: 500 var(--tw-fs-md) var(--tw-font); transform: translateY(calc(10 * var(--tw-u))); transition: transform 520ms var(--tw-ease); }
.gm-guide.is-on .gm-guide-card { transform: none; }
.gm-guide-eyebrow { font-size: var(--tw-fs-xs); font-weight: 600; letter-spacing: 0.22em; text-transform: uppercase; color: var(--tw-sun); }
.gm-guide-card h2 { margin: var(--tw-2) 0 var(--tw-3); font-size: calc(24 * var(--tw-u)); font-weight: 600; letter-spacing: -0.01em; line-height: 1.2; }
.gm-guide-body { color: var(--tw-ink-2); line-height: 1.55; }
.gm-guide-body p { margin: 0 0 var(--tw-3); }
.gm-guide-body b { color: var(--tw-ink); font-weight: 600; }
.gm-guide-list { display: grid; gap: calc(7 * var(--tw-u)); margin: 0 0 var(--tw-3); }
.gm-guide-row { display: grid; grid-template-columns: calc(92 * var(--tw-u)) 1fr; gap: var(--tw-3); align-items: baseline; }
.gm-guide-row .k { display: flex; flex-wrap: wrap; gap: 3px; }
.gm-guide-row kbd { font: 600 var(--tw-fs-xs) var(--tw-mono); color: var(--tw-ink); padding: 1px calc(6 * var(--tw-u)); border-radius: calc(4 * var(--tw-u));
	border: 1px solid var(--tw-line-2); background: var(--tw-fill); }
.gm-guide-where { display: grid; gap: var(--tw-2); margin: var(--tw-1) 0 var(--tw-3); }
.gm-guide-where div { display: flex; align-items: center; gap: var(--tw-3); padding: var(--tw-2) var(--tw-3); border-radius: var(--tw-r-md); background: var(--tw-fill); border: 1px solid var(--tw-line); }
.gm-guide-where i { width: calc(12 * var(--tw-u)); height: calc(12 * var(--tw-u)); border-radius: 50%; flex: none; box-shadow: 0 0 0 1.5px rgba(255,255,255,0.8); }
.gm-guide-where .is-joe i { background: var(--tw-sun); }
.gm-guide-where .is-marta i { background: var(--tw-aqua); }
.gm-guide-where span { flex: 1; }
.gm-guide-where em { font-style: normal; font-family: var(--tw-mono); font-size: var(--tw-fs-sm); color: var(--tw-ink-2); white-space: nowrap; }
.gm-guide-foot { display: flex; align-items: center; justify-content: space-between; gap: var(--tw-3); margin-top: var(--tw-4); }
.gm-guide-dots { display: flex; gap: 6px; }
.gm-guide-dots span { width: 6px; height: 6px; border-radius: 50%; background: var(--tw-fill-2); transition: background var(--tw-med), width var(--tw-med) var(--tw-ease); }
.gm-guide-dots span.is-on { width: 18px; border-radius: 3px; background: var(--tw-sun); }
.gm-guide-btns { display: flex; align-items: center; gap: var(--tw-2); }
.gm-guide-hint { color: var(--tw-ink-3); font-size: var(--tw-fs-xs); margin-right: var(--tw-2); }
.gm-coach { position: absolute; right: var(--tw-edge); bottom: calc(var(--tw-edge) + 184 * var(--tw-u) + var(--tw-3)); width: min(calc(290 * var(--tw-u)), calc(100vw - 2 * var(--tw-edge)));
	padding: var(--tw-3) var(--tw-4); border-radius: var(--tw-r-lg); color: var(--tw-ink); font: 500 var(--tw-fs-sm) var(--tw-font); line-height: 1.5;
	pointer-events: none; opacity: 0; transform: translateY(calc(8 * var(--tw-u))); visibility: hidden;
	transition: opacity 360ms var(--tw-ease), transform 480ms var(--tw-ease), visibility 0s linear 480ms, right var(--tw-slow) var(--tw-ease); }
.tw-root[data-panel='open'] .gm-coach { right: calc(var(--tw-panel-w) + 2 * var(--tw-3)); }
.gm-coach.is-on { opacity: 1; transform: none; visibility: visible; transition: opacity 360ms var(--tw-ease), transform 480ms var(--tw-ease), visibility 0s, right var(--tw-slow) var(--tw-ease); }
.gm-coach-eyebrow { display: block; margin-bottom: 3px; font-size: var(--tw-fs-xs); font-weight: 600; letter-spacing: 0.2em; text-transform: uppercase; color: var(--tw-aqua); }
.gm-coach b { color: var(--tw-ink); font-weight: 600; }
.gm-coach kbd { font: 600 var(--tw-fs-xs) var(--tw-mono); color: var(--tw-ink); padding: 0 calc(5 * var(--tw-u)); border-radius: calc(4 * var(--tw-u)); border: 1px solid var(--tw-line-2); background: var(--tw-fill); }

.tw-help-guide { display: flex; align-items: center; gap: var(--tw-4); margin-top: var(--tw-4); padding-top: var(--tw-4); border-top: 1px solid var(--tw-line);
	color: var(--tw-ink-2); font-size: var(--tw-fs-sm); line-height: 1.5; }
.tw-help-guide b { color: var(--tw-ink); }
.tw-help-guide .gm-btn { flex: none; }
@media (max-height: 860px) { .gm-coach { right: calc(var(--tw-edge) + 58 * var(--tw-u)); } }
@media (max-width: 640px) { .tw-help-guide { flex-direction: column; align-items: flex-start; } .gm-coach { bottom: calc(var(--tw-edge) + 128 * var(--tw-u) + var(--tw-3)); } .gm-guide-row { grid-template-columns: calc(78 * var(--tw-u)) 1fr; } }
@media (prefers-reduced-motion: reduce) { .gm-guide-card, .gm-coach { transform: none !important; } }
`,Yf=(...e)=>e.map(e=>`<kbd>${e}</kbd>`).join(``),Xf=(e,t)=>`<div class="gm-guide-row"><span class="k">${e}</span><span>${t}</span></div>`,Zf=[{eyebrow:`歡迎來到喵喵海島`,title:`在海島釣魚，賣掉你的漁獲`,body:`<p>在<b>沙灘</b>、<b>碼頭</b>或你的<b>船</b>上釣魚。淺灘、碼頭邊、礁岩上方和外海深水咬餌的魚都不一樣，還會隨時間變化。</p>
			<p>把漁獲賣給碼頭邊魚攤的<b>老喬</b>，再拿錢去船屋旁船用品店找<b>瑪塔</b>升級裝備：更強的魚線、更快的捲線器、更大的魚艙、探魚器，還有夜釣用的燈。</p>`},{eyebrow:`釣魚`,title:`拋竿、揚竿、收線`,body:`<div class="gm-guide-list">
			${Xf(Yf(`R`),`拿出釣竿（在水邊或船上）`)}
			${Xf(Yf(`按住`,`左鍵`),`蓄力，放開拋竿。按越久拋越遠`)}
			${Xf(Yf(`左鍵`),`浮標被<b>拉下水</b>時揚竿（輕點只是試咬）`)}
			${Xf(Yf(`按住`,`左鍵`),`收線。<b>張力變紅時放開</b>，不然會斷線`)}
			${Xf(Yf(`右鍵`),`把空線收回來`)}
			${Xf(Yf(`I`),`你的保冷箱和漁獲圖鑑`)}
		</div>`},{eyebrow:`移動方式`,title:`老喬和瑪塔`,body:`<div class="gm-guide-list">
			${Xf(Yf(`W`,`A`,`S`,`D`),`移動，滑鼠看方向，<kbd>Shift</kbd> 奔跑`)}
			${Xf(Yf(`E`),`上船、掌舵、和老喬與瑪塔說話`)}
			${Xf(Yf(`F1`),`全部操作說明，也能重看這份引導`)}
		</div>
		<div class="gm-guide-where">
			<div class="is-joe"><i></i><span><b>老喬</b> · 碼頭邊的魚攤</span><em data-where="joe"></em></div>
			<div class="is-marta"><i></i><span><b>瑪塔</b> · 船屋旁的船用品店</span><em data-where="marta"></em></div>
		</div>
		<p style="margin:0;color:var(--tw-ink-3);font-size:var(--tw-fs-sm)">兩人都在右下角的地圖上有標記。</p>`}],Qf={rodOut:`按住<b>滑鼠左鍵</b>蓄力，放開拋竿。試試深一點的水域、碼頭邊或礁岩上方。`,nibble:`浮標在輕點：有魚在<b>試咬</b>。等它被<b>拉下水</b>，再點擊揚竿。`,fishOn:`<b>按住滑鼠左鍵</b>收線。張力指針接近<b>紅區</b>時先放開，等它穩下來再繼續收。`,caught:`放進保冷箱了（<kbd>I</kbd>）。把漁獲賣給碼頭邊魚攤的<b>老喬</b>，他在地圖上有標記。`,full:`你的保冷箱<b>滿了</b>。賣給老喬，或去船用品店找瑪塔買更大的魚艙。`,boat:`你的船。<kbd>E</kbd> 上船，在舵輪旁再按 <kbd>E</kbd> 駕駛（<kbd>W</kbd><kbd>S</kbd> 油門、<kbd>A</kbd><kbd>D</kbd> 轉向）。柴油找瑪塔買。`,joe:`<b>老喬</b>收購你的魚。按 <kbd>E</kbd> 看他出多少。`,marta:`<b>瑪塔</b>賣升級裝備和柴油。按 <kbd>E</kbd> 看她有什麼。`},$f=(e,t,n)=>{let r=document.createElement(e);return t&&(r.className=t),n!==void 0&&(r.innerHTML=n),r};function ep(e,t,n,r){let i=Math.atan2(n-e,-(r-t));return[`北方`,`東北方`,`東方`,`東南方`,`南方`,`西南方`,`西方`,`西北方`][(Math.round(i/(Math.PI/4))%8+8)%8]}var tp=class{constructor(e,t,n=null){this.ui=e,this.game=t,this.minimap=n;let r=$f(`style`);r.textContent=Jf,document.head.append(r),this.seen=this._load(),this.el=$f(`div`,`gm-guide tw-interactive`,`<div class="gm-guide-card tw-glass" role="dialog" aria-modal="true" aria-live="polite">
			<div class="gm-guide-eyebrow"></div><h2></h2><div class="gm-guide-body"></div>
			<div class="gm-guide-foot"><div class="gm-guide-dots">${Zf.map(()=>`<span></span>`).join(``)}</div>
			<div class="gm-guide-btns"><span class="gm-guide-hint">Enter 繼續 · Esc 跳過</span><button type="button" class="gm-btn is-ghost gm-guide-skip">跳過</button><button type="button" class="gm-btn gm-guide-next">下一步</button></div></div></div>`),this.card=this.el.firstChild,this.eyebrow=this.el.querySelector(`.gm-guide-eyebrow`),this.title=this.el.querySelector(`h2`),this.body=this.el.querySelector(`.gm-guide-body`),this.dots=[...this.el.querySelectorAll(`.gm-guide-dots span`)],this.nextBtn=this.el.querySelector(`.gm-guide-next`),this.el.querySelector(`.gm-guide-skip`).addEventListener(`click`,e=>{e.stopPropagation(),this.close()}),this.nextBtn.addEventListener(`click`,e=>{e.stopPropagation(),this.next()}),e.root.append(this.el),this.coach=$f(`div`,`gm-coach tw-glass`,`<span class="gm-coach-eyebrow">小提示</span><span class="gm-coach-text"></span>`),this.coachText=this.coach.lastChild,(e.hud||e.root).append(this.coach),this.open=!1,this.step=0,this._wait=this.seen.intro?-1:.8,this._coachT=0,this._queue=[],this._whereT=0,this._prev={lastCatch:t.state.lastCatch},this._onKey=e=>{if(this.open){if(e.code===`Escape`)this.close();else if(e.code===`Enter`||e.code===`Space`||e.code===`ArrowRight`)this.next();else if(e.code===`ArrowLeft`)this.show(Math.max(0,this.step-1));else if(e.code!==`F1`)return;e.preventDefault(),e.stopPropagation()}},this._onDown=e=>{this.open&&(e.target&&e.target.closest&&e.target.closest(`button`)||(e.preventDefault(),e.stopPropagation(),this.next()))},window.addEventListener(`keydown`,this._onKey,!0),window.addEventListener(`mousedown`,this._onDown,!0)}_load(){try{return JSON.parse(localStorage.getItem(qf)||`{}`)||{}}catch{return{}}}_save(){try{localStorage.setItem(qf,JSON.stringify(this.seen))}catch{}}show(e){this.step=e;let t=Zf[e];this.eyebrow.textContent=t.eyebrow,this.title.textContent=t.title,this.body.innerHTML=t.body,this.dots.forEach((t,n)=>t.classList.toggle(`is-on`,n===e)),this.nextBtn.textContent=e===Zf.length-1?`開始釣魚`:`下一步`,this.minimap&&this.minimap.highlight(e===Zf.length-1?[`joe`,`marta`]:[]),this._whereT=0,this.open||(this.open=!0,this.el.classList.add(`is-on`))}next(){this.step<Zf.length-1?this.show(this.step+1):this.close()}close(){this.open&&(this.open=!1,this.el.classList.remove(`is-on`),this.minimap&&this.minimap.highlight([]),this.seen.intro=!0,this._save())}replay(){this.seen={},this._save(),this._queue.length=0,this._hideCoach(),this.ui.toggleHelp&&this.ui.toggleHelp(!1),this.show(0)}tip(e){this.seen[e]||this._queue.includes(e)||this._current===e||this._queue.push(e)}_hideCoach(){this._current=null,this.coach.classList.remove(`is-on`)}update(e){let t=this.ui,n=this.game,r=n.app,i=r.player;if(this._wait>=0&&!t._start&&(this._wait-=e,this._wait<0&&this.show(0)),this.open){if(this._whereT-=e,this._whereT<=0&&this.step===Zf.length-1){this._whereT=.25;let e=i.position.x,t=i.position.z;for(let[n,r]of[[`joe`,Id],[`marta`,qd]]){let i=this.body.querySelector(`[data-where="${n}"]`);i&&(i.textContent=`${Math.round(Math.hypot(r.x-e,r.z-t))} m ${ep(e,t,r.x,r.z)}`)}}return}let a=n.rod,o=n.bite,s=this._prev;a.equipped&&!s.equipped&&this.tip(`rodOut`),o&&o.phase===`nibble`&&this.tip(`nibble`),n.fight&&!s.fight&&this.tip(`fishOn`);let c=n.state.lastCatch;c&&c!==s.lastCatch&&c.kept&&(this._afterCard=`caught`),this._afterCard&&!(n.hud&&n.hud.catchOpen)&&!n.landing&&(this.tip(this._afterCard),this._afterCard=null);let l=n.state;if(l.holdKg>=l.stats.holdKg*.92&&this.tip(`full`),i.mode===`walk`){let e=r.boatCtl;e&&Math.hypot(e.position.x-i.position.x,e.position.z-i.position.z)<9&&this.tip(`boat`);for(let e of n.vendors)e.inRange(i.position)&&this.tip(e.kind===`buyer`?`joe`:`marta`)}s.equipped=a.equipped,s.fight=!!n.fight,s.lastCatch=c;let u=n.hud&&(n.hud.catchOpen||n.hud.invOpen||n.hud.standOpen);if(this._current)this._coachT-=e,(this._coachT<=0||u)&&this._hideCoach();else if(this._queue.length&&!u){let e=this._queue.shift();this._current=e,this.seen[e]=!0,this._save(),this.coachText.innerHTML=Qf[e],this.coach.classList.add(`is-on`),this._coachT=7.5}}},np=9e3,rp=class{constructor(e){this.app=e,this.state=new Mu,this.state.load(),this.rod=new sd({scene:e.scene,camera:e.camera,query:e.query,terrain:e.terrainData,audio:e.audio}),this.rod.onLand=e=>this.onBobberLanded(e),this.stand=new zd({scene:e.scene,terrain:e.terrainData,colliders:e.colliders}),this.display=new df({scene:e.scene,stall:this.stand.iceFish()}),this.landing=null,this.chandlery=new Jd({scene:e.scene,terrain:e.terrainData,colliders:e.colliders,material:this.stand.material}),this.vendors=[this.stand.vendor,this.chandlery.vendor];let t=e.boatCtl;this._engineBase={maxThrust:t.maxThrust,pitchSpeed:t.pitchSpeed},this.floods=[],e.localLights&&this.addFloodlights(e.localLights,e.boat),this._fuelOut=!1,this._sonarT=0,this._sonar=null,this.hud=null,this.fight=null,this.bite=null,this._lmb=!1,this._rmb=!1,this._hookedSpecies=null,this._pier=Sa.pier,this._tmp=new k,this.applyGear(),this.state.onChange(()=>this.applyGear())}applyGear(){let e=this.state.stats;this.rod.setGear({castM:e.castM,reelSpeed:e.reelSpeed});let t=this.app.boatCtl;t&&this._engineBase&&(t.maxThrust=this._engineBase.maxThrust*e.speedMul*e.speedMul,t.pitchSpeed=this._engineBase.pitchSpeed*e.speedMul);for(let t of this.floods||[])t.scale=+!!e.deckLights}addFloodlights(e,t){let n=t.group;for(let t of[-.8,.8]){let r=new k(t,2.25,-1),i=new k(t*.25,-.75,-.62).normalize(),a={position:new k,color:new De(1,.93,.8),intensity:3.2,range:14,kind:`boatFlood`,dir:new k,cosInner:.8,cosOuter:.45,scale:0,update(){n.updateWorldMatrix(!0,!1),this.position.copy(r).applyMatrix4(n.matrixWorld),this.dir.copy(i).transformDirection(n.matrixWorld)}};a.update(),this.floods.push(a),e.add(a)}}buy(e){let t=this.state.buy(e);return t&&this.toast(`${Tu[e].name}: ${t.label}`),t}refuel(){let e=this.state.refuel();return e>0&&(this._fuelOut=!1,this.toast(`加滿了 · ${e.toFixed(0)} 公升`)),e}toast(e,t=2600){this.hud?this.hud.toast(e,t):console.log(`[game]`,e)}get canFish(){let e=this.app,t=e.player;return!e.freeCam&&(t.mode===`walk`||t.mode===`deck`)&&!(e.ui&&e.ui.ui&&e.ui.ui._photo)}update(e){let t=this.app,n=t.player,r=t.input,i=this.rod;if(this._cardDismissed=!1,!this.hud&&t.ui&&t.ui.ui&&typeof document<`u`&&document.head){let e=t.ui.ui;this.hud=new jf(e,this),this.minimap=new Kf(e.hud||e.root,this),this.guide=new tp(e,this,this.minimap),e.onReplayGuide=()=>this.guide.replay()}let a=this.canFish;r.hit(`KeyR`)&&a&&!this.fight&&(i.equip(!i.equipped),i.equipped||this.cancelLine(),this.toast(i.equipped?`拿出釣竿 · 按住滑鼠左鍵拋竿`:`收起釣竿`,1600)),!a&&i.equipped&&(this.cancelLine(!0),i.equip(!1)),this.hud&&(r.hit(`KeyI`)||r.hit(`Tab`))&&this.hud.toggleInventory(),this.hud&&r.hit(`Escape`)&&(this.hud.toggleInventory(!1),this.hud.closeStand());let o=r.mouseDown&&r.enabled,s=r.rightDown&&r.enabled,c=o&&!this._lmb,l=!o&&this._lmb,u=s&&!this._rmb;this._lmb=o,this._rmb=s;let d=this.hud&&(this.hud.invOpen||this.hud.standOpen);i.equipped&&!d&&(i.state===`idle`&&c?i.startWindup():i.state===`windup`&&l?i.release():i.state===`floating`?c?this.strike():u&&(i.retrieve(),this.bite=null):i.state===`flying`&&u&&i.retrieve()),i.state===`floating`?this.updateBite(e):this.fight||(i.dip=Math.max(0,i.dip-e*4)),this.fight&&this.updateFight(e,o&&!d),i.update(e,{visible:a,fight:this.fight});let f=this.landing;if(f&&i.state===`landing`&&a){let n=t.camera.position,a=i.bobber,o=Math.atan2(n.x-a.x,n.z-a.z);f.card&&(!f.shown&&i.t>.3&&(f.shown=!0,this.hud.showCatch(f.card,np)),f.shown&&(f.cardT+=e,o+=Math.sin(f.cardT*.7)*.55,(c||r.hit(`KeyE`)||r.hit(`Escape`)||f.cardT>np/1e3)&&(this._cardDismissed=!0,this.endLanding()))),this.landing&&(f.card?this.display.shown&&this.display.hide():this.display.show(f.species,f.kg,a,o,e),!f.card&&i.t>2.8&&this.endLanding())}else(this.landing||this.display.shown)&&this.endLanding();n.busy=i.lineInWater||i.state===`windup`,this.updateBoat(e);for(let t of this.vendors)t.update(e,n.mode===`walk`?n.position:null);this.updateVendors(r,n),!n.prompt&&a&&(n.prompt=this.prompt());let p=n.mode===`boat`||n.mode===`deck`;this.hud&&this.hud.portrait&&this.hud.portrait.update(e),this.hud&&this.hud.update({fuel:p?{litres:this.state.fuelL,tank:this.state.stats.fuelL}:null,sonar:p&&this.state.stats.finder?this._sonar:null,fight:this.fight,casting:i.state===`windup`,power:i.power,bite:this.bite&&this.bite.phase===`take`,aiming:i.equipped}),this.minimap&&this.minimap.update(e),this.guide&&this.guide.update(e)}prompt(){let e=this.rod,t=this.app.player;if(!e.equipped)return t.mode===`deck`||t.mode===`walk`&&[`wood`,`wetsand`,`water`].includes(t.surface)?{key:`R`,text:`拿出釣竿`}:null;let n=this.bite;switch(e.state){case`idle`:return{key:`LMB`,text:`按住蓄力，放開拋竿   ·   R  收起釣竿`};case`windup`:return{key:`LMB`,text:`放開拋竿（按越久拋越遠）`};case`flying`:return null;case`floating`:return n&&n.phase===`take`?{key:`LMB`,text:`現在揚竿！`}:n&&n.phase===`nibble`?{key:`…`,text:`有魚在試咬 · 等浮標被拉下水`}:{key:`RMB`,text:`等待咬餌 · 按右鍵收線`};case`retrieving`:return{key:`RMB`,text:`收線中`};case`fighting`:return this.fight&&this.fight.tension>this.fight.band[1]?{key:`LMB`,text:`張力太大了 · 放開！`}:{key:`LMB`,text:`按住收線 · 張力變紅時放開`};case`landing`:return null;default:return null}}updateBoat(e){let t=this.app,n=t.boatCtl,r=t.player,i=this.state;if(n.driven?i.burn(Du(n.rpm)*e)<=0&&(n.throttle=0,this._fuelOut||this.toast(`沒油了 · 去船屋旁的船用品店買柴油`,4e3),this._fuelOut=!0):this._wasDriven&&i.save(),this._wasDriven=n.driven,(r.mode===`boat`||r.mode===`deck`)&&i.stats.finder&&(this._sonarT-=e,this._sonarT<=0)){this._sonarT=.5;let e=n.position.x,r=n.position.z,i=Math.max(0,-t.terrainData.heightAt(e,r)),a=this.habitatAtPoint(e,r,i),o=0;for(let e in a)o+=a[e];this._sonar={depth:i,fish:Math.min(1,o/1.4)}}}updateVendors(e,t){let n=this.hud,r=null;if(t.mode===`walk`)for(let e of this.vendors)e.inRange(t.position)&&(r=e);for(let e of this.vendors)e.talking=!!(n&&n.standOpen&&n.vendor===e);n&&n.standOpen&&(!r||r!==n.vendor)&&n.closeStand(),!(!r||this.fight||this._cardDismissed||n&&n.catchOpen)&&(t.prompt||={key:`E`,text:n&&n.standOpen?`離開`:`和${r.name.split(` ·`)[0]}說話`},e.hit(`KeyE`)&&(n?n.standOpen?n.closeStand():n.openStand(r):r.kind===`buyer`&&this.sellAll()))}sellAll(){let e=this.state.sell();return e.count&&this.toast(`賣了 ${e.count} 條魚，得 $${e.total}`),this.app.audio&&this.app.audio.coin&&this.app.audio.coin(),e}sell(e){let t=this.state.sell(e);return t.count&&this.toast(`賣得 $${t.total}`),t}habitat(){return this.habitatAtPoint(this.rod.bobber.x,this.rod.bobber.z,this.rod.depth)}habitatAtPoint(e,t,n){let r={x:e,z:t},i=Sa.reef,a=Math.hypot(r.x-i.center.x,r.z-i.center.z)-i.radius,o=this._pier,s=(e,t,n,i)=>Math.hypot(Math.max(e-r.x,0,r.x-t),Math.max(n-r.z,0,r.z-i)),c=s(o.x-o.width/2,o.x+o.width/2,o.zStart,o.zEnd),l=s(o.x-o.headWidth/2,o.x+o.headWidth/2,o.zEnd-o.headDepth,o.zEnd);return vu({depth:n,reefDist:a,pierDist:Math.min(c,l)})}get hour(){return this.app.settings.timeOfDay}onBobberLanded(e){if(e!==`water`){this.toast(`落在沙灘上了`,1400);return}this.bite={phase:`wait`,t:Su(this.habitat(),this.hour)}}updateBite(e){let t=this.rod,n=this.bite;if(n&&(n.t-=e,n.phase===`nibble`?t.dip=Math.max(0,Math.sin(Math.min(1,n.pulse||0)*Math.PI)*.45):n.phase===`take`?t.dip+=(1.4-t.dip)*(1-Math.exp(-e*14)):t.dip=Math.max(0,t.dip-e*3),n.phase===`nibble`&&(n.pulse=(n.pulse||0)+e*3.2),!(n.t>0))){if(n.phase===`wait`){let e=bu(this.habitat(),this.hour);if(!e){n.t=8;return}n.species=e,n.kg=xu(e),n.phase=`nibble`,n.nibbles=1+Math.floor(Math.random()*3),n.t=.7+Math.random()*.8,n.pulse=0}else n.phase===`nibble`?(n.nibbles--,n.pulse=0,n.nibbles>0?n.t=.6+Math.random()*1:(n.phase=`take`,n.t=2.4-mu[n.species].fight*.5,this.app.audio&&this.app.audio.fishSplash&&this.app.audio.fishSplash(t.bobber,.35))):n.phase===`take`&&(this.toast(`牠咬了餌就跑`,1800),this.bite={phase:`wait`,t:Su(this.habitat(),this.hour)})}}strike(){let e=this.bite;if(!e||e.phase===`wait`||e.phase===`nibble`){e&&e.phase===`nibble`&&this.toast(`還不行 · 等牠把浮標拉下水`,1500);return}let t=this.state.stats;this.fight=new wu({species:e.species,kg:e.kg,lineKg:t.lineKg,reelSpeed:t.reelSpeed,distance:Math.max(3,this.rod.lineOut)}),this.bite=null,this.rod.hook(),this.toast(`上鉤了！`,1200)}updateFight(e,t){let n=this.fight,r=n.update(e,t),i=this.app.audio;if(n.surge>.6&&!n._splashed&&i&&i.fishSplash&&i.fishSplash(this.rod.bobber,.3+.5*Math.min(1,n.kg/8)),n._splashed=n.surge>.6?!0:n.surge<.3?!1:n._splashed,r===`fighting`)return;this.fight=null,this.rod.dip=0;let a=mu[n.species].name;if(r===`caught`){let e=this.state.addFish(n.species,n.kg,this.hour),t=this.state.lastCatch;i&&i.fishSplash&&i.fishSplash(this.rod.bobber,.8),i&&i.fishFlop&&i.fishFlop(),this.hud?this.landing={species:n.species,kg:n.kg,card:t,cardT:0}:(e?this.toast(`${t.record?`新紀錄！`:``}${a} · ${e.kg.toFixed(2)} kg · $${e.value}`,3600):this.toast(`${a} · ${n.kg.toFixed(1)} kg · ${this.state.upgrades.hold>0?`魚艙`:`保冷箱`}放不下了，把牠放走了`,3600),this.landing={species:n.species,kg:n.kg}),this.rod.land()}else r===`snapped`?(this.toast(`啪！斷線了`,2400),i&&i.lineSnap&&i.lineSnap(),this.rod.setState(`idle`)):(this.toast(`牠把鉤子甩掉了`,2e3),this.rod.endFight())}endLanding(){this.landing=null,this.display.hide(),this.hud&&this.hud.catchOpen&&this.hud.hideCatch(),this.rod.state===`landing`&&this.rod.setState(`idle`)}cancelLine(e=!1){this.fight&&!e&&this.toast(`跑掉了`,1400),this.fight=null,this.bite=null,this.rod.state!==`stowed`&&this.rod.setState(this.rod.equipped?`idle`:`stowed`)}},ip=1025,ap=9.81,op=Math.PI/180,sp=T.smoothstep,cp=T.clamp,lp=new k,up=new k,dp=new k,fp=new k,pp=new k,mp=new k,hp=new k,gp=new k,_p=new k,vp=new k,yp=new k,bp=new k,xp=new k,Sp=new k,Cp=new k,wp=new k,Tp=new k,Ep=new k,Dp=new k,Op=new k,kp=new k,Ap=new D,jp=new D,Mp=class{constructor({model:e,query:t,terrain:n,colliders:r}){this.model=e,this.query=t,this.terrain=n,this.colliders=r;let i=e.hydro||{};this.mass=i.suggestedMass||3200,this.com=i.centerOfMass?new k().copy(i.centerOfMass):new k(0,.3,-.74),this.inertia=i.inertia?i.inertia.clone():new k(14600,15700,3500),this.inertia.z*=1.24,this.addedMass=new k(.6,.7,.05),this.addedInertia=new k(1,.4,.2);let a=i.centerOfBuoyancy?i.centerOfBuoyancy.z:this.com.z;this.samples=e.hullSamples.map(e=>({p:new k(e.position.x*.79,e.position.y,a+(e.position.z-a)*.9),area:e.area,bottom:e.bottomY??e.position.y}));let o=0;for(let e of this.samples)o+=e.area*(e.p.z-a)**2;this.pitchStiffness=ip*ap*o,this.slot=t.allocate(`boatHull`,this.samples.length),this.stations=[[-3.4,.73],[-2.3,.78],[-1.2,.8],[-.1,.77],[1,.62],[2.1,.33],[3.2,.14]],this.lateralY=.06,this.bank=0,this.hullLift=.5,this.rudderLift=2.8,this.position=new k().copy(Sa.boatDock.position),this.quaternion=new D().setFromAxisAngle(new k(0,1,0),Sa.boatDock.heading),this.velocity=new k,this.angular=new k,this.throttle=0,this.steer=0,this.rpm=0,this.maxThrust=26e3,this.pitchSpeed=16,this.reverseFactor=.45,this.driven=!1,this.moored=!0,this.mooring={anchor:Sa.boatDock.position.clone(),heading:Sa.boatDock.heading};let s=this.samples.length;this.waterH=new Float32Array(s),this.waterV=new Float32Array(s),this.waterOff=new Float32Array(s),this.hEff=new Float32Array(s),this.qx=new Float32Array(s),this.qz=new Float32Array(s),this.gx=new Float32Array(s),this.gz=new Float32Array(s),this.hasWater=!1,this.wetFraction=0,this.speed=0,this.forwardSpeed=0,this.thrust=0,this.slam=0,this.onSlam=null,this._acc=0,this._age=0,this.bowWorld=new k,this.sternWorld=new k,this.apply()}toWorld(e,t){return t.copy(e).applyQuaternion(this.quaternion).add(this.position)}forward(e){return e.set(0,0,1).applyQuaternion(this.quaternion)}setInput(e,t,n){this.throttleTarget=e,this.throttle+=(e-this.throttle)*(1-Math.exp(-n*2.2)),this.steer+=(t-this.steer)*(1-Math.exp(-n*1.2))}queueQueries(){let e=this.query,t=e.latency;for(let n=0;n<this.samples.length;n++)this.toWorld(this.samples[n].p,xp).addScaledVector(this.velocity,t),e.setPoint(this.slot+n,xp.x,xp.z)}readQueries(){let e=this.query;if(!e.cpuValid||e.version===this._qVersion)return;let t=e.resultTime-(this._qTime??e.resultTime);this._qVersion=e.version,this._qTime=e.resultTime;let n=e.cpu,r=e.resultInputs;for(let e=0;e<this.samples.length;e++){let i=(this.slot+e)*4,a=n[i];Number.isFinite(a)||(a=this.hasWater?this.waterH[e]:0);let o=Number.isFinite(n[i+1])?n[i+1]:0,s=Number.isFinite(n[i+2])?n[i+2]:0,c=Math.sqrt(Math.max(1-o*o-s*s,.05)),l=-o/c,u=-s/c,d=0;if(this.hasWater&&t>1e-4){let n=r[i]-this.qx[e],o=r[i+1]-this.qz[e];d=(a-this.waterH[e]-.5*((l+this.gx[e])*n+(u+this.gz[e])*o))/t}this.hasWater?this.waterOff[e]=this.hEff[e]-a:this.waterOff[e]=0,this.waterV[e]+=(cp(d,-3,3)-this.waterV[e])*.5,this.waterH[e]=a,this.hEff[e]=a+this.waterOff[e],this.qx[e]=r[i],this.qz[e]=r[i+1],this.gx[e]=l,this.gz[e]=u}this._age=0,this.hasWater=!0}update(e){if(this.readQueries(),!this.hasWater){this.apply();return}let t=this.driven?Math.abs(this.throttle):0,n=Math.max(t,this.driven?.15:0),r=n>this.rpm?.9:1.3;this.rpm+=(n-this.rpm)*(1-Math.exp(-Math.min(e,.1)/r));let i=1/120;this._acc+=Math.min(e,.1);let a=0;for(;this._acc>=i&&a<12;)this.step(i),this._acc-=i,a++;this.isFinite()||this.reset(),this.model.setThrottle(this.throttle),this.model.setSteering(this.steer),this.model.setPropellerRPM(this.rpm*2400*Math.sign(this.throttle||1)),this.apply()}step(e){let t=this.mass,n=lp.set(0,-t*ap,0),r=up.set(0,0,0),i=this.toWorld(this.com,dp),a=Ap.copy(this.quaternion).invert(),o=(e,t)=>{n.add(e),r.add(pp.copy(t).sub(i).cross(e))};this._age=Math.min(this._age+e,.12);let s=Math.exp(-e/.06),c=0,l=0,u=0;for(let e=0;e<this.samples.length;e++){let t=this.samples[e];this.waterOff[e]*=s;let n=this.waterH[e]+this.waterV[e]*this._age+this.waterOff[e];this.hEff[e]=n;let r=this.toWorld(t.p,fp),a=n-r.y;if(l+=t.area,a<=0)continue;let d=Math.min(a,1.6),f=Math.min(1,a/.3);c+=t.area*f,u+=t.area*Math.min(d/Math.max(-t.p.y,.05),1.5),hp.copy(this.angular).cross(pp.copy(r).sub(i)).add(this.velocity);let p=hp.y-this.waterV[e]*.6,m=Math.min(1,d/.25)*t.area;mp.set(0,ip*ap*t.area*d-(1800*p+900*p*Math.abs(p))*m,0),o(mp,r)}let d=this.wetFraction=l>0?c/l:0,f=l>0?cp(u/l,0,1):0,p=Math.min(1,d*1.6),m=this.forward(vp),h=yp.set(1,0,0).applyQuaternion(this.quaternion),g=bp.set(0,1,0).applyQuaternion(this.quaternion);gp.copy(this.velocity).applyQuaternion(a);let _=gp.z,v=gp.x;this.speed=this.velocity.length(),this.forwardSpeed=_;let y=_p.copy(this.angular).applyQuaternion(a),b=Math.abs(_),x=(40*b+22*b*b+3e3*sp(b,2.8,5.4)+55*b*b*sp(b,7,11))*p;fp.set(0,-.2,this.com.z),this.toWorld(fp,fp),o(mp.copy(m).multiplyScalar(-x*Math.sign(_)),fp),n.addScaledVector(this.velocity,-3.3*this.speed);let S=0;for(let[e,t]of this.stations){let n=e-this.com.z,r=v+y.y*n-y.z*(this.lateralY-this.com.y),i=-.5*ip*t*(this.hullLift*b*r+1.1*r*Math.abs(r))*p;S+=i*r,fp.set(0,this.lateralY,e),this.toWorld(fp,fp),o(mp.copy(h).multiplyScalar(i),fp)}r.addScaledVector(m,this.bank*b*v*p);let C=this.toWorld(this.model.propeller,fp),ee=cp((this.sampleWaterAt(C)-C.y)/.3+.5,0,1),te=this.driven?Math.sign(this.throttle):0,w=this.rpm*(this.driven&&Math.abs(this.throttle)>.02?1:0),T=0;te>0?T=this.maxThrust*w*w*Math.max(0,1-Math.max(_,0)/(this.pitchSpeed*Math.max(w,.2))):te<0&&(T=-this.reverseFactor*this.maxThrust*w*w*Math.max(0,1-Math.max(-_,0)/(this.pitchSpeed*.6*Math.max(w,.2)))),T*=ee,this.thrust=T,o(mp.copy(m).multiplyScalar(T),C),T<0&&o(mp.copy(h).multiplyScalar(-T*.08),C);let E=this.toWorld(Sp.set(0,-.15,this.model.rudder.z),Sp),D=Math.max(T,0)*2/(ip*.14),O=_*Math.abs(_)+.9*D,ne=Math.sqrt(Math.abs(O))*Math.sign(O),k=v+y.y*(this.model.rudder.z-this.com.z),A=cp(this.steer*.6+(Math.abs(ne)>.3?Math.atan2(k,Math.abs(ne))*Math.sign(ne):0),-.7,.7),re=.5*ip*.12*Math.abs(O)*this.rudderLift*Math.sin(A)*Math.cos(A)*ee*Math.sign(O||1);o(mp.copy(h).multiplyScalar(-re),E),o(mp.copy(m).multiplyScalar(-Math.abs(re*Math.sin(A))*.8*Math.sign(_||1)),E);let ie=(2.8*sp(_,2.5,4.8)-.8*sp(_,4.8,7.5)-.4*sp(_,7.5,10.5))*op;r.addScaledVector(h,this.pitchStiffness*ie*f*-1),n.addScaledVector(g,t*ap*.15*sp(_,3.5,9)*f);let ae=.2+p;if(xp.set(-y.x*25e3,-y.y*2e3,-y.z*(4500+900*b)).multiplyScalar(ae).applyQuaternion(this.quaternion),r.add(xp),this.moored&&!this.driven){let e=this.mooring.anchor,t=5500,i=4200,a=e.x-this.position.x,o=e.z-this.position.z;n.x+=a*t-this.velocity.x*i,n.z+=o*t-this.velocity.z*i;let s=this.mooring.heading-this.getYaw();s=Math.atan2(Math.sin(s),Math.cos(s)),r.y+=s*6e4-this.angular.y*3e4}this.contacts(n,r,i);let oe=gp.copy(n).applyQuaternion(a);oe.x/=t*(1+this.addedMass.x*p),oe.y/=t*(1+this.addedMass.y*p),oe.z/=t*(1+this.addedMass.z*p),this.velocity.addScaledVector(oe.applyQuaternion(this.quaternion),e);let se=r.applyQuaternion(a),ce=this.inertia,le=this.addedInertia;se.set(se.x/(ce.x*(1+le.x*p)),se.y/(ce.y*(1+le.y*p)),se.z/(ce.z*(1+le.z*p))),this.angular.addScaledVector(se.applyQuaternion(this.quaternion),e),i.addScaledVector(this.velocity,e);let ue=this.angular,j=ue.length()*e;j>1e-8&&(jp.setFromAxisAngle(xp.copy(ue).normalize(),j),this.quaternion.premultiply(jp).normalize()),this.position.copy(i).sub(xp.copy(this.com).applyQuaternion(this.quaternion))}isFinite(){let e=e=>Number.isFinite(e.x)&&Number.isFinite(e.y)&&Number.isFinite(e.z);return e(this.position)&&e(this.velocity)&&e(this.angular)&&Number.isFinite(this.quaternion.w)}reset(){this.position.copy(Sa.boatDock.position),this.quaternion.setFromAxisAngle(new k(0,1,0),Sa.boatDock.heading),this.velocity.set(0,0,0),this.angular.set(0,0,0),this.throttle=0,this.steer=0,this.rpm=0,this.moored=!0,this.mooring.anchor.copy(Sa.boatDock.position),this.mooring.heading=Sa.boatDock.heading}getYaw(){let e=this.forward(Cp);return Math.atan2(e.x,e.z)}sampleWaterAt(e){let t=0,n=1/0;for(let r=0;r<this.samples.length;r++){this.toWorld(this.samples[r].p,wp);let i=(wp.x-e.x)**2+(wp.z-e.z)**2;i<n&&(n=i,t=this.hasWater?this.hEff[r]:0)}return t}contacts(e,t,n){let r=this.contactPoints||=[new k(0,-.7,3.2),new k(0,-.75,0),new k(0,-.72,-3.4),new k(1.1,-.4,1.5),new k(-1.1,-.4,1.5),new k(1.2,-.35,-2.5),new k(-1.2,-.35,-2.5),new k(0,.2,4.2)],i=Tp,a=Ep,o=Dp,s=Op;for(let c of r){this.toWorld(c,i);let r=this.terrain.heightAt(i.x,i.z)-i.y;if(r>0){a.copy(this.angular).cross(s.copy(i).sub(n)).add(this.velocity);let c=r*4e5-Math.min(a.y,0)*3e4;o.set(-a.x*6e3,Math.max(c,0),-a.z*6e3),e.add(o),t.add(s.copy(i).sub(n).cross(o))}}if(this.colliders){let r=this.outline||=[new k(0,.3,4.1),new k(1.2,.3,2),new k(-1.2,.3,2),new k(1.4,.3,-1),new k(-1.4,.3,-1),new k(1.2,.3,-3.8),new k(-1.2,.3,-3.8)],c=kp;for(let l of r)this.toWorld(l,i),c.copy(i),c.y-=.9,this.colliders.resolveCapsule(c,.25,1.6,0)&&(a.copy(this.angular).cross(s.copy(i).sub(n)).add(this.velocity),o.set((c.x-i.x)*26e4-a.x*8e3,0,(c.z-i.z)*26e4-a.z*8e3),e.add(o),t.add(s.copy(i).sub(n).cross(o)))}}apply(){let e=this.model.group;e.position.copy(this.position),e.quaternion.copy(this.quaternion),e.updateMatrixWorld(!0),this.toWorld(xp.set(0,0,3.9),this.bowWorld),this.toWorld(xp.set(0,0,-3.8),this.sternWorld)}},Np=new k,Pp=new k,Fp=new k;new k;var Ip=new k,Lp=new k,Rp=new k,zp=new k,Bp=new j,Vp=new k,Hp=new k(1,1,1),Up={to:null,spread:.3,jitter:.05,life:.8,sizeJitter:.5},Wp=class{constructor({speedThreshold:e,velocityScale:t,intensity:n,lifetime:r}){this.speedThreshold=e,this.velocityScale=t,this.intensity=n,this.lifetime=r}response(e){return Math.min(30,Math.max(0,e-this.speedThreshold)*this.velocityScale)}},Gp=3,Kp=300,qp=150,Jp=class{constructor({boat:e,spray:t}){this.boat=e,this.spray=t,this.velocitySource=new Wp({speedThreshold:.4,velocityScale:1.6,intensity:1,lifetime:.8}),this.impactSource=new Wp({speedThreshold:.6,velocityScale:1.2,intensity:3,lifetime:1.4});let n=e.model.lines,r=n.wlEnd-.02,i=0;for(let e=n.wlStart;e<=n.wlEnd;e+=.05)i=Math.max(i,n.halfBeamAt(e));let a=r;for(;a>n.wlStart&&n.halfBeamAt(a)<.92*i;)a-=.05;this.contacts=[];for(let e of[1,-1]){let t=[];for(let i=0;i<=Gp;i++){let o=(i/Gp)**1.3,s=r+(a-r)*o;t.push(new k(e*(n.halfBeamAt(s)+.03),.05,s))}for(let n=0;n<Gp;n++){let r=t[n],i=t[n+1],a=Ip.subVectors(i,r).setY(0).normalize();this.contacts.push({side:e,a:r,b:i,mid:r.clone().add(i).multiplyScalar(.5),length:r.distanceTo(i),normal:new k(-e*a.z,0,e*a.x),depth:0,rate:0,primed:!1,carry:[0,0,0,0,0]})}}let o=0;for(let e=0;e<=200;e++)o=Math.max(o,n.sheerX(e/200));let s=n.zBow;for(;s>n.zAft&&n.sheerX(n.tAtSheerZ(s))<.95*o;)s-=.05;let c=r;for(;c>n.wlStart&&n.halfBeamAt(c)<.95*i;)c-=.05;let l=new je;for(let t of e.model.colliders||[])(t.tag===`houseWall`||t.tag===`roof`)&&(l.expandByPoint(Ip.copy(t.center).sub(t.half)),l.expandByPoint(Ip.copy(t.center).add(t.half)));l.isEmpty()&&l.set(new k(0,-10,0),new k(0,-10,0)),this.shape={zAft:n.zAft,zShoulder:s,zStem:n.zBow,halfBeam:o+.02,wlShoulder:c,wlStem:n.wlEnd,wlHalfBeam:i+.01,ySheerAft:n.sheerY(0)+.04,ySheerStem:n.sheerY(1)+.04,yBottom:-.8,boxMin:l.min.clone(),boxMax:l.max.clone()},t.setBodyShape&&t.setBodyShape(this.shape),this.stern=new k(0,.05,n.wlStart+.1),this.washCarry=0,this.slamCooldown=0,this.burst=0,this.stats={particles:0,requests:0,demandV:0,demandI:0}}_halfBeam(e,t){let n=this.shape,r=T.clamp,i=T.lerp,a=i(n.ySheerAft,n.ySheerStem,r((e-n.zAft)/(n.zStem-n.zAft),0,1)),o=r(t/Math.max(a,.1),0,1),s=i(n.wlShoulder,n.zShoulder,o),c=i(n.wlStem,n.zStem,o),l=i(n.wlHalfBeam,n.halfBeam,o);if(e>=c)return 0;let u=r((e-s)/Math.max(c-s,.01),0,1);return l*Math.sqrt(Math.max(1-u*u,.02))}_emit(e,t,n,r,i,a,o,s,c){e.carry[t]+=n;let l=Math.floor(e.carry[t]);l<=0||(e.carry[t]-=l,!(this.spray.nReq>24)&&(Up.to=Pp,Up.spread=o,Up.jitter=s,Up.life=a,Up.sizeJitter=.6,this.spray.emit(Np,c,l,i,r,Up),this.stats.particles+=l,this.stats.requests++))}update(e){let t=this.boat,n=this.spray;if(this.stats.particles=this.stats.requests=0,n.setBody&&n.setBody(Bp.compose(t.position,t.quaternion,Hp),t.velocity),e<=0||!t.hasWater)return;e=Math.min(e,1/20),t.forward(zp);let r=Math.max(t.velocity.dot(zp),0),i=this.velocitySource,a=this.impactSource;this.slamCooldown=Math.max(0,this.slamCooldown-e);let o=0,s=0,c=0,l=0;for(let n of this.contacts){t.toWorld(n.mid,Fp);let u=t.sampleWaterAt(Fp),d=u-Fp.y,f=n.primed?(d-n.depth)/e:0;n.rate+=(f-n.rate)*Math.min(1,e/.03),n.depth=d,n.primed=!0;let p=T.smoothstep(d,-.35,-.08)*(1-T.smoothstep(d,.7,1.1));n.wet=p,Rp.subVectors(Fp,t.position),Lp.copy(t.angular).cross(Rp).add(t.velocity),n.vel=n.vel||new k,n.vel.copy(Lp),n.n=n.n||new k,n.n.copy(n.normal).applyQuaternion(t.quaternion).setY(0).normalize(),n.hw=u;let m=Math.max(0,Lp.x*n.n.x+Lp.z*n.n.z);n.rV=i.response(m),n.rI=a.response(n.rate),n.demandV=n.length*n.rV*i.intensity*p,n.demandI=n.length*n.rI*a.intensity*p*(.15+.85*T.smoothstep(r,2,6)),c+=n.demandV,l+=n.demandI,o+=n.demandV+n.demandI,n.a.z===this.contacts[0].a.z&&p>.3&&r>2.5&&(s=Math.max(s,Math.min((n.rate-1.8)*.4+r*.02,1)))}this.stats.demandV=c,this.stats.demandI=l,s>0&&this.slamCooldown===0&&(this.slamCooldown=.4,t.onSlam&&t.onSlam(s)),this.burst=Math.max(this.burst*Math.exp(-e/.15),s);let u=this.burst,d=1+2.5*u,f=Math.min(1,qp/Math.max(1e-6,o*Kp*e*d*1.3));T.smoothstep(r,4,10);let p=T.smoothstep(r,3,6),m=this._side||=[{best:null,n:0},{best:null,n:0}];m[0].best=m[1].best=null,m[0].n=m[1].n=0;for(let t of this.contacts){let n=t.demandV+t.demandI,r=m[t.side>0?0:1];t.nEmit=n*Kp*e*f*d,r.n+=t.nEmit,n>1e-4&&(!r.best||n>r.best.demandV+r.best.demandI)&&(r.best=t)}for(let e of this.contacts){if(e.demandV+e.demandI<=1e-4)continue;let n=e.nEmit,r=e.demandI/(e.demandV+e.demandI),o=e.rV*(1-r)+e.rI*r,s=e.vel.x*e.n.x+e.vel.z*e.n.z;Ip.copy(e.vel).addScaledVector(e.n,-s).multiplyScalar(.6),Ip.y=e.vel.y*.3;let c=e.rV*.55*(1-r)+e.rI*1.15*r+u*2.5;Ip.addScaledVector(e.n,.8*o+.4+u*1),Ip.y+=c;let l=Math.min(.5,s*s/(2*Qr)*.5),d=Math.min(Math.max(e.hw+l-t.position.y,-.3),.9),f=Math.min(Math.max(e.hw+l*.6-t.position.y,-.3),.9);t.toWorld(Vp.set(e.side*(this._halfBeam(e.a.z,d)+.05),d,e.a.z),Np),t.toWorld(Vp.set(e.side*(this._halfBeam(e.b.z,f)+.05),f,e.b.z),Pp),Np.y=e.hw+l,Pp.y=e.hw+l*.6;let h=(.3*Math.hypot(.65*o,c)+.15)*(1+u),g=i.lifetime*(1-r)+a.lifetime*r;this._emit(e,0,n,Nc.DROPLET,.005+6e-4*o,g,h,.05,Ip);let _=m[e.side>0?0:1];if(_.best!==e)continue;let v=_.n;this._emit(e,1,v*.025*p*(1-u*.5),Nc.SHEET,.12+.02*o,.45,h*.5,.06,Ip),this._emit(e,2,v*.3*T.smoothstep(o,1,5),Nc.LIGAMENT,.011+.0012*o,g,h,.05,Ip),this._emit(e,3,v*(.06*r*T.smoothstep(e.rI,1.5,5)+.1*u)*p,Nc.SPRAY,.04+.004*o+.03*u,.6+.4*r,h,.12,Ip),this._emit(e,4,v*(.04*r+.15*u)*p,Nc.MIST,.3+.2*u,2,h*.5,.15,Lp.copy(Ip).multiplyScalar(.6))}t.toWorld(t.model.propeller,Fp);let h=t.sampleWaterAt(Fp)-Fp.y,g=t.driven&&h>-.2?Math.sqrt(Math.abs(t.thrust||0)/1e3)*Math.exp(-Math.max(h,0)/.45):0;if(g>.05&&(t.toWorld(this.stern,Np),t.sampleWaterAt(Np)-Np.y>-.3)){this.washCarry+=g*45*e;let r=Math.floor(this.washCarry);this.washCarry-=r;let i=Math.sign(t.thrust||t.throttle)||1;Ip.copy(t.velocity).multiplyScalar(.6).addScaledVector(zp,-(.8+g*.6)*i),Ip.y=.5+g*.5,r>0&&n.nReq<=24&&(Up.to=null,Up.spread=.8,Up.jitter=.35,Up.life=.8,Up.sizeJitter=.5,n.emit(Np,Ip,r,.005,Nc.DROPLET,Up),this.stats.particles+=r,this.stats.requests++)}}};export{Oa as $,$e as $t,bs as A,qn as At,ns as B,M as Bt,Ks as C,Pr as Ct,J as D,tr as Dt,Vs as E,Nr as Et,ls as F,fn as Ft,wo as G,Kt as Gt,Ko as H,Xt as Ht,cs as I,cn as It,R as J,Rt as Jt,io as K,qt as Kt,K as L,N as Lt,ws as M,Fn as Mt,rs as N,xn as Nt,_s as O,Jn as Ot,W as P,yn as Pt,ka as Q,gt as Qt,is as R,sn as Rt,Ac as S,Wr as St,Ws as T,kr as Tt,Go as U,Yt as Ut,gs as V,Jt as Vt,Vo as W,Zt as Wt,Ma as X,It as Xt,to as Y,Lt as Yt,ja as Z,vt as Zt,Z as _,Qr as _t,Id as a,_e as an,Zi as at,fc as b,Fr as bt,Wl as c,A as cn,Ui as ct,al as d,E as dn,Ii as dt,He as en,Sa as et,Uc as f,T as fn,ki as ft,zc as g,Zr as gt,Nc as h,Jr as ht,qd as i,ye as in,oa as it,js as j,P as jt,vs as k,Xn as kt,ll as l,k as ln,Vi as lt,sl as m,si as mt,Mp as n,je as nn,ra as nt,pu as o,he as on,Yi as ot,ol as p,_i as pt,ro as q,Bt as qt,rp as r,De as rn,ia as rt,Gl as s,j as sn,Hi as st,Jp as t,Fe as tn,aa as tt,ml as u,D as un,Li as ut,hc as v,Yr as vt,Us as w,ar as wt,jc as x,Ur as xt,Mc as y,ei as yt,us as z,Wt as zt};