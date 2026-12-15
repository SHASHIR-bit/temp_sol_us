import { useEffect, useRef, useState } from "react";

/**
 * Exact Solvency geometric emblem paths (from public/img/logos/logo-white.svg)
 * in original path coordinate space with transform:
 *   x_svg = -2.04 + 0.1 * x,  y_svg = 299.38 - 0.1 * y
 */
const SOLVENCY_PATHS = [
    "M1465 2549 c-275 -27 -613 -152 -829 -307 -174 -125 -373 -393 -402 -541 -6 -29 -4 -33 12 -29 10 2 23 12 29 23 64 122 228 299 354 380 258 166 524 247 811 246 126 0 293 -25 388 -57 151 -50 329 -192 402 -319 134 -234 111 -516 -64 -778 -96 -146 -299 -323 -465 -407 -24 -12 -108 -43 -188 -70 -148 -50 -167 -67 -60 -56 127 14 253 55 422 136 163 79 259 144 372 253 246 236 363 477 363 746 0 181 -68 347 -206 500 -109 122 -243 194 -456 245 -174 42 -312 52 -483 35z",
    "M1569 1996 c-49 -11 -178 -72 -203 -96 -4 -4 50 -7 120 -7 125 2 131 1 188 -28 63 -32 130 -99 153 -155 11 -24 14 -52 9 -92 -7 -73 4 -75 65 -10 93 96 117 174 80 258 -46 102 -104 134 -256 140 -60 2 -122 -2 -156 -10z",
    "M1250 1993 c-142 -11 -404 -66 -470 -99 -61 -31 -94 -66 -85 -93 24 -77 228 -216 470 -320 179 -78 271 -130 340 -193 69 -63 95 -102 95 -139 0 -26 -90 -118 -141 -145 -18 -9 -39 -23 -47 -30 -20 -21 9 -18 99 10 122 38 207 83 271 145 67 66 70 82 32 159 -30 61 -78 102 -187 161 -43 23 -126 72 -185 108 -59 36 -123 75 -142 86 -19 12 -60 41 -90 65 -86 69 -97 102 -55 157 25 33 113 89 159 101 14 3 30 12 37 20 12 15 6 15 -101 7z",
];

function samplePathToModelSpace(d, curveSteps = 8) {
    const tokens = d.match(/[a-zA-Z]|[-+]?\d*\.?\d+/g) || [];
    const raw = [];
    let i = 0;
    let cmd = "";
    let cx = 0;
    let cy = 0;

    while (i < tokens.length) {
        if (/^[a-zA-Z]$/.test(tokens[i])) {
            cmd = tokens[i++];
            if (cmd === "z" || cmd === "Z") continue;
        }
        if (cmd === "M") {
            cx = parseFloat(tokens[i++]);
            cy = parseFloat(tokens[i++]);
            raw.push([cx, cy]);
            cmd = "L";
        } else if (cmd === "c") {
            const x1 = cx + parseFloat(tokens[i++]);
            const y1 = cy + parseFloat(tokens[i++]);
            const x2 = cx + parseFloat(tokens[i++]);
            const y2 = cy + parseFloat(tokens[i++]);
            const x3 = cx + parseFloat(tokens[i++]);
            const y3 = cy + parseFloat(tokens[i++]);
            for (let s = 1; s <= curveSteps; s++) {
                const t = s / curveSteps;
                const mt = 1 - t;
                const mt2 = mt * mt;
                const t2 = t * t;
                const x = mt2 * mt * cx + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t2 * t * x3;
                const y = mt2 * mt * cy + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t2 * t * y3;
                raw.push([x, y]);
            }
            cx = x3;
            cy = y3;
        } else {
            break;
        }
    }

    const pts = [];
    for (let k = 0; k < raw.length; k++) {
        const sx = -2.04 + 0.1 * raw[k][0];
        const sy = 299.38 - 0.1 * raw[k][1];
        const vx = (sx - 140.0) / 120.0;
        const vy = -(sy - 140.0) / 120.0; // Y-up in 3D space
        const prev = pts[pts.length - 1];
        if (!prev || Math.hypot(vx - prev[0], vy - prev[1]) > 0.002) {
            pts.push([vx, vy]);
        }
    }
    if (pts.length > 1 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.002) {
        pts.pop();
    }
    return pts;
}

function polygonSignedArea(poly) {
    let area = 0;
    for (let i = 0; i < poly.length; i++) {
        const [x1, y1] = poly[i];
        const [x2, y2] = poly[(i + 1) % poly.length];
        area += x1 * y2 - x2 * y1;
    }
    return area * 0.5;
}

function cross2D(a, b, c) {
    return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
}

function pointInTri2D(p, a, b, c) {
    return cross2D(a, b, p) >= -1e-8 && cross2D(b, c, p) >= -1e-8 && cross2D(c, a, p) >= -1e-8;
}

function earClipTriangulate(inputPoly) {
    const poly = polygonSignedArea(inputPoly) < 0 ? [...inputPoly].reverse() : [...inputPoly];
    const indices = poly.map((_, idx) => idx);
    const tris = [];
    let guard = indices.length * indices.length;

    while (indices.length > 3 && guard > 0) {
        let clipped = false;
        const n = indices.length;
        for (let i = 0; i < n; i++) {
            guard--;
            const ia = indices[(i - 1 + n) % n];
            const ib = indices[i];
            const ic = indices[(i + 1) % n];
            const a = poly[ia];
            const b = poly[ib];
            const c = poly[ic];
            if (cross2D(a, b, c) <= 1e-10) continue;

            let hasInside = false;
            for (let j = 0; j < n; j++) {
                const ij = indices[j];
                if (ij === ia || ij === ib || ij === ic) continue;
                if (pointInTri2D(poly[ij], a, b, c)) {
                    hasInside = true;
                    break;
                }
            }
            if (!hasInside) {
                tris.push([ia, ib, ic]);
                indices.splice(i, 1);
                clipped = true;
                break;
            }
        }
        if (!clipped) break;
    }
    if (indices.length === 3) {
        tris.push([indices[0], indices[1], indices[2]]);
    }
    return { poly, tris };
}

function buildExtrudedLogoBuffers(halfDepth = 0.24) {
    // Interleaved layout: [x, y, z, nx, ny, nz, faceFlag (1 = cap, 0 = side/bevel)]
    const data = [];
    const pushVert = (x, y, z, nx, ny, nz, faceFlag) => {
        data.push(x, y, z, nx, ny, nz, faceFlag);
    };

    const zFront = halfDepth;
    const zBack = -halfDepth;
    const bevelZ = 0.028;

    for (const d of SOLVENCY_PATHS) {
        const sampled = samplePathToModelSpace(d, 9);
        const { poly, tris } = earClipTriangulate(sampled);
        const n = poly.length;

        // Front & back flat brushed caps
        for (const [ia, ib, ic] of tris) {
            const a = poly[ia];
            const b = poly[ib];
            const c = poly[ic];
            pushVert(a[0], a[1], zFront, 0, 0, 1, 1);
            pushVert(b[0], b[1], zFront, 0, 0, 1, 1);
            pushVert(c[0], c[1], zFront, 0, 0, 1, 1);

            pushVert(a[0], a[1], zBack, 0, 0, -1, 1);
            pushVert(c[0], c[1], zBack, 0, 0, -1, 1);
            pushVert(b[0], b[1], zBack, 0, 0, -1, 1);
        }

        // Precompute outward edge normals for CCW contour
        const edgeNormals = [];
        for (let i = 0; i < n; i++) {
            const p0 = poly[i];
            const p1 = poly[(i + 1) % n];
            const dx = p1[0] - p0[0];
            const dy = p1[1] - p0[1];
            const len = Math.hypot(dx, dy) || 1;
            edgeNormals.push([dy / len, -dx / len]);
        }

        const normAt = (edgeIdx, vertIdx) => {
            const eCurr = edgeNormals[edgeIdx];
            const adjIdx = vertIdx === edgeIdx ? (edgeIdx - 1 + n) % n : (edgeIdx + 1) % n;
            const eAdj = edgeNormals[adjIdx];
            const dot = eCurr[0] * eAdj[0] + eCurr[1] * eAdj[1];
            if (dot > 0.55) {
                const sx = eCurr[0] + eAdj[0];
                const sy = eCurr[1] + eAdj[1];
                const sl = Math.hypot(sx, sy) || 1;
                return [sx / sl, sy / sl];
            }
            return eCurr;
        };

        const addWallQuad = (p0, p1, zTop, zBot, n0Top, n1Top, n0Bot, n1Bot, flagTop, flagBot) => {
            pushVert(p0[0], p0[1], zTop, n0Top[0], n0Top[1], n0Top[2], flagTop);
            pushVert(p0[0], p0[1], zBot, n0Bot[0], n0Bot[1], n0Bot[2], flagBot);
            pushVert(p1[0], p1[1], zTop, n1Top[0], n1Top[1], n1Top[2], flagTop);

            pushVert(p1[0], p1[1], zTop, n1Top[0], n1Top[1], n1Top[2], flagTop);
            pushVert(p0[0], p0[1], zBot, n0Bot[0], n0Bot[1], n0Bot[2], flagBot);
            pushVert(p1[0], p1[1], zBot, n1Bot[0], n1Bot[1], n1Bot[2], flagBot);
        };

        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            const p0 = poly[i];
            const p1 = poly[j];
            const [nx0, ny0] = normAt(i, i);
            const [nx1, ny1] = normAt(i, j);

            const n0Side = [nx0, ny0, 0];
            const n1Side = [nx1, ny1, 0];

            // Chamfer-lit front rim normal, flat radial center wall, chamfer-lit back rim normal
            const tiltZ = 0.65;
            const fl0 = Math.hypot(nx0, ny0, tiltZ);
            const fl1 = Math.hypot(nx1, ny1, tiltZ);
            const n0FrontLip = [nx0 / fl0, ny0 / fl0, tiltZ / fl0];
            const n1FrontLip = [nx1 / fl1, ny1 / fl1, tiltZ / fl1];
            const n0BackLip = [nx0 / fl0, ny0 / fl0, -tiltZ / fl0];
            const n1BackLip = [nx1 / fl1, ny1 / fl1, -tiltZ / fl1];

            addWallQuad(p0, p1, zFront, zFront - bevelZ, n0FrontLip, n1FrontLip, n0Side, n1Side, 0.35, 0);
            addWallQuad(p0, p1, zFront - bevelZ, zBack + bevelZ, n0Side, n1Side, n0Side, n1Side, 0, 0);
            addWallQuad(p0, p1, zBack + bevelZ, zBack, n0Side, n1Side, n0BackLip, n1BackLip, 0, 0.35);
        }
    }

    return new Float32Array(data);
}

let cachedMeshData = null;
function getMeshData() {
    if (!cachedMeshData) {
        cachedMeshData = buildExtrudedLogoBuffers(0.24);
    }
    return cachedMeshData;
}

const VERTEX_SHADER_SRC = `
    attribute vec3 aPos;
    attribute vec3 aNormal;
    attribute float aFaceFlag;

    uniform mat4 uProj;
    uniform mat4 uModelView;
    uniform mat3 uNormalMat;

    varying vec3 vNormalView;
    varying vec3 vPosView;
    varying vec3 vModelPos;
    varying float vFaceFlag;

    void main() {
        vec4 mv = uModelView * vec4(aPos, 1.0);
        vPosView = mv.xyz;
        vNormalView = normalize(uNormalMat * aNormal);
        vModelPos = aPos;
        vFaceFlag = aFaceFlag;
        gl_Position = uProj * mv;
    }
`;

const FRAGMENT_SHADER_SRC = `
    precision highp float;

    varying vec3 vNormalView;
    varying vec3 vPosView;
    varying vec3 vModelPos;
    varying float vFaceFlag;

    uniform float uTime;
    uniform float uHover;

    vec3 sampleStudioEnv(vec3 R) {
        float y = R.y;
        // Deep Solvency navy ground bouncing up into bottom metallic faces
        vec3 groundLow  = vec3(0.11, 0.19, 0.33);
        vec3 groundMid  = vec3(0.30, 0.39, 0.52);
        vec3 horizonRim = vec3(0.95, 0.97, 1.00);
        vec3 skyMid     = vec3(0.64, 0.72, 0.84);
        vec3 skyTop     = vec3(0.97, 0.99, 1.00);

        vec3 env = mix(groundLow, groundMid, smoothstep(-0.75, -0.08, y));
        env = mix(env, skyMid, smoothstep(-0.08, 0.25, y));
        env = mix(env, skyTop, smoothstep(0.35, 0.95, y));

        // Signature architectural horizontal studio softbox streak on metallic chrome
        float horizonBand = exp(-pow((y - 0.08) * 7.5, 2.0));
        env = mix(env, horizonRim, horizonBand * 0.82);

        // Secondary diagonal studio softbox shimmer
        float diag = exp(-pow((R.x * 0.65 + y * 0.75 - 0.55) * 4.5, 2.0));
        env += vec3(0.36, 0.42, 0.50) * diag;
        return env;
    }

    void main() {
        vec3 N = normalize(vNormalView);
        vec3 V = normalize(-vPosView);
        vec3 R = reflect(-V, N);

        vec3 studioEnv = sampleStudioEnv(R);

        // Brushed sterling-platinum surface albedo
        float brushLines = sin(vModelPos.y * 92.0 + vModelPos.x * 8.0) * 0.018;
        float topGrad = clamp(vModelPos.y * 0.45 + 0.5, 0.0, 1.0);
        vec3 faceAlbedo = mix(vec3(0.76, 0.81, 0.89), vec3(0.97, 0.98, 1.00), topGrad) + brushLines;
        vec3 wallAlbedo = vec3(0.72, 0.77, 0.86);
        vec3 albedo = mix(wallAlbedo, faceAlbedo, smoothstep(0.15, 0.95, vFaceFlag));

        // Metallic Fresnel Schlick reflectance (F0 ~ 0.84 for brushed silver)
        float ndotv = max(dot(N, V), 0.0);
        float fresnel = 0.80 + 0.20 * pow(1.0 - ndotv, 4.0);

        // Primary studio key light (upper front-right)
        vec3 L1 = normalize(vec3(0.55, 0.72, 0.85));
        vec3 H1 = normalize(L1 + V);
        float diff1 = max(dot(N, L1), 0.0);
        float spec1 = pow(max(dot(N, H1), 0.0), mix(36.0, 56.0, vFaceFlag));

        // Cool cyan-silver rim light (upper back-left for crisp edge separation on navy)
        vec3 L2 = normalize(vec3(-0.78, 0.48, 0.35));
        vec3 H2 = normalize(L2 + V);
        float diff2 = max(dot(N, L2), 0.0);
        float spec2 = pow(max(dot(N, H2), 0.0), 42.0);

        // Moving crisp specular sheen on flat brushed face while rotating
        float faceSweep = smoothstep(0.6, 1.0, vFaceFlag) *
            exp(-pow((dot(N, normalize(vec3(sin(uTime * 1.4), 0.18, 0.92))) - 0.92) * 8.0, 2.0));

        vec3 color = albedo * (0.28 + 0.56 * studioEnv * fresnel + 0.24 * diff1 + 0.14 * diff2);
        color += vec3(1.0, 0.99, 0.97) * spec1 * (0.48 + 0.18 * uHover);
        color += vec3(0.68, 0.86, 1.00) * spec2 * 0.26;
        color += vec3(0.95, 0.98, 1.00) * faceSweep * 0.22;

        // Edge silhouette polish against #021B40 navy navbar
        float rimGlow = pow(1.0 - ndotv, 2.8) * (0.16 + 0.14 * uHover);
        color += vec3(0.75, 0.87, 1.0) * rimGlow;

        // Filmic Reinhard tone curve so highlights gleam without flat clipping
        color = color / (color + vec3(0.42)) * 1.36;
        gl_FragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
    }
`;

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
    }
    return shader;
}

function makePerspectiveMat4(fovYRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovYRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
        f / aspect, 0, 0, 0,
        0, f, 0, 0,
        0, 0, (far + near) * nf, -1,
        0, 0, 2 * far * near * nf, 0,
    ]);
}

function makeModelViewAndNormal(rotY, rotX, zOffset) {
    const cy = Math.cos(rotY);
    const sy = Math.sin(rotY);
    const cx = Math.cos(rotX);
    const sx = Math.sin(rotX);

    // Rx * Ry (Y rotation first, gentle pitch second)
    const m00 = cy;
    const m01 = sx * sy;
    const m02 = cx * sy;
    const m10 = 0;
    const m11 = cx;
    const m12 = -sx;
    const m20 = -sy;
    const m21 = sx * cy;
    const m22 = cx * cy;

    const mv = new Float32Array([
        m00, m01, m02, 0,
        m10, m11, m12, 0,
        m20, m21, m22, 0,
        0, 0, zOffset, 1,
    ]);

    const norm = new Float32Array([
        m00, m01, m02,
        m10, m11, m12,
        m20, m21, m22,
    ]);

    return { mv, norm };
}

export default function BrandSymbol3D({ hovered = false, className = "" }) {
    const canvasRef = useRef(null);
    const hoveredRef = useRef(hovered);
    const [useFallback, setUseFallback] = useState(false);

    useEffect(() => {
        hoveredRef.current = hovered;
    }, [hovered]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const gl =
            canvas.getContext("webgl", {
                alpha: true,
                antialias: true,
                powerPreference: "high-performance",
                premultipliedAlpha: false,
            }) ||
            canvas.getContext("experimental-webgl", {
                alpha: true,
                antialias: true,
            });

        if (!gl) {
            setUseFallback(true);
            return;
        }

        const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
        const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
        if (!vs || !fs) {
            setUseFallback(true);
            return;
        }

        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            setUseFallback(true);
            return;
        }

        const mesh = getMeshData();
        const vertCount = mesh.length / 7;
        const vbo = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
        gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);

        const stride = 7 * 4;
        const aPos = gl.getAttribLocation(program, "aPos");
        const aNormal = gl.getAttribLocation(program, "aNormal");
        const aFaceFlag = gl.getAttribLocation(program, "aFaceFlag");

        const uProj = gl.getUniformLocation(program, "uProj");
        const uModelView = gl.getUniformLocation(program, "uModelView");
        const uNormalMat = gl.getUniformLocation(program, "uNormalMat");
        const uTime = gl.getUniformLocation(program, "uTime");
        const uHover = gl.getUniformLocation(program, "uHover");

        const resizeCanvas = () => {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 3);
            const targetW = Math.max(1, Math.round((rect.width || 88) * dpr));
            const targetH = Math.max(1, Math.round((rect.height || 68) * dpr));
            if (canvas.width !== targetW || canvas.height !== targetH) {
                canvas.width = targetW;
                canvas.height = targetH;
            }
            gl.viewport(0, 0, canvas.width, canvas.height);
        };

        resizeCanvas();
        const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resizeCanvas) : null;
        if (ro) ro.observe(canvas);

        const reducedMotionQuery =
            typeof window !== "undefined" && window.matchMedia
                ? window.matchMedia("(prefers-reduced-motion: reduce)")
                : null;

        let rafId = 0;
        let angleY = -0.35; // Starts at a crisp 3D angle
        let hoverBlend = 0;
        let lastTs = performance.now();

        const renderFrame = (now) => {
            const dt = Math.min((now - lastTs) / 1000, 0.05);
            lastTs = now;

            const reduced = Boolean(reducedMotionQuery?.matches);
            hoverBlend += ((hoveredRef.current ? 1 : 0) - hoverBlend) * Math.min(1, dt * 8);

            if (!reduced) {
                // Smooth elite 360° every ~5.2s, subtly faster polish on hover
                const angularSpeed = (Math.PI * 2) / 5.2 + hoverBlend * 0.35;
                angleY = (angleY + angularSpeed * dt) % (Math.PI * 2);
            } else {
                angleY = -0.38;
            }

            const pitchX = 0.11 + hoverBlend * 0.05;

            resizeCanvas();
            gl.clearColor(0, 0, 0, 0);
            gl.clearDepth(1.0);
            gl.enable(gl.DEPTH_TEST);
            gl.enable(gl.CULL_FACE);
            gl.cullFace(gl.BACK);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

            gl.useProgram(program);
            gl.bindBuffer(gl.ARRAY_BUFFER, vbo);

            gl.enableVertexAttribArray(aPos);
            gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
            gl.enableVertexAttribArray(aNormal);
            gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, stride, 3 * 4);
            gl.enableVertexAttribArray(aFaceFlag);
            gl.vertexAttribPointer(aFaceFlag, 1, gl.FLOAT, false, stride, 6 * 4);

            const aspect = canvas.width / Math.max(1, canvas.height);
            const proj = makePerspectiveMat4(0.46, aspect, 0.5, 25); // ~26.4 deg lens for crisp architectural perspective
            const { mv, norm } = makeModelViewAndNormal(angleY, pitchX, -4.08);

            gl.uniformMatrix4fv(uProj, false, proj);
            gl.uniformMatrix4fv(uModelView, false, mv);
            gl.uniformMatrix3fv(uNormalMat, false, norm);
            gl.uniform1f(uTime, now * 0.001);
            gl.uniform1f(uHover, hoverBlend);

            gl.drawArrays(gl.TRIANGLES, 0, vertCount);

            if (!reduced) {
                rafId = requestAnimationFrame(renderFrame);
            }
        };

        rafId = requestAnimationFrame(renderFrame);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            if (ro) ro.disconnect();
            gl.deleteBuffer(vbo);
            gl.deleteProgram(program);
            gl.deleteShader(vs);
            gl.deleteShader(fs);
        };
    }, []);

    if (useFallback) {
        return (
            <span className={`brand-symbol-3d brand-symbol-fallback ${className}`} aria-hidden="true">
                <span className="brand-symbol-spinner">
                    {Array.from({ length: 12 }).map((_, layer) => (
                        <svg
                            key={layer}
                            viewBox="20 42 240 198"
                            className="brand-symbol-layer"
                            style={{
                                transform: `translateZ(${(layer - 5.5) * 0.9}px)`,
                                opacity: layer === 11 || layer === 0 ? 1 : 0.92,
                            }}
                        >
                            <defs>
                                <linearGradient id={`sol-silver-fb-${layer}`} x1="0" y1="0" x2="1" y2="1">
                                    <stop offset="0%" stopColor={layer === 11 ? "#ffffff" : "#9ba7b8"} />
                                    <stop offset="50%" stopColor={layer === 11 ? "#dbe4f0" : "#6c7a8e"} />
                                    <stop offset="100%" stopColor={layer === 11 ? "#b7c4d6" : "#4b596d"} />
                                </linearGradient>
                            </defs>
                            <g transform="translate(-2.04,299.38) scale(0.1,-0.1)" fill={`url(#sol-silver-fb-${layer})`}>
                                {SOLVENCY_PATHS.map((d, idx) => (
                                    <path key={idx} d={d} />
                                ))}
                            </g>
                        </svg>
                    ))}
                </span>
            </span>
        );
    }

    return (
        <span className={`brand-symbol-3d ${className}`} aria-hidden="true">
            <canvas ref={canvasRef} className="brand-symbol-canvas" />
        </span>
    );
}
