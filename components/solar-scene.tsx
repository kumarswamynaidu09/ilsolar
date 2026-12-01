"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Instance, Instances, OrbitControls } from "@react-three/drei";
import { Component, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";
import { Vector3, type Mesh } from "three";

const sunlightDirection = new Vector3(-1,-1,-.7).normalize();

function Fallback() {
  return <div className="static-panel" role="img" aria-label="Static diagram of a solar panel with a grid of photovoltaic cells"/>;
}
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return {failed: true}; }
  render() { return this.state.failed ? <Fallback/> : this.props.children; }
}

function EnergyFlow({reduce}: {reduce:boolean}) {
  const marker = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const invalidate=useThree(state=>state.invalidate);
  useFrame((_,delta)=>{
    if (reduce || !marker.current) return;
    elapsed.current+=Math.min(delta,.05);
    const progress=Math.min(elapsed.current/1.8,1);
    marker.current.position.set(-1.45+2.9*progress,-1.17,.13);
    if (progress<1) invalidate();
  });
  return <group>
    <mesh position={[0,-1.17,.13]}><boxGeometry args={[2.95,.025,.025]}/><meshBasicMaterial color="#f4b942"/></mesh>
    <mesh ref={marker} position={reduce ? [1.45,-1.17,.13] : [-1.45,-1.17,.13]}><sphereGeometry args={[.055,12,8]}/><meshBasicMaterial color="#f4b942"/></mesh>
  </group>;
}

export default function SolarScene() {
  const [angle, setAngle] = useState(0);
  const [lost, setLost] = useState(false);
  const [flow,setFlow]=useState(0);
  const reduce=useReducedMotion() ?? false;
  if (lost) return <Fallback/>;
  return <SceneBoundary><div className="model-stage">
    <Canvas shadows camera={{position:[3,2.3,4], fov:40}} fallback={<Fallback/>} frameloop="demand" dpr={[1,1.5]} onCreated={({gl}) => gl.domElement.addEventListener("webglcontextlost", () => setLost(true), {once:true})}>
      <ambientLight intensity={1.4}/>
      <directionalLight castShadow shadow-mapSize={[512,512]} position={[3,5,4]} intensity={2.2}/>
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.6,0]} receiveShadow><planeGeometry args={[12,12]}/><shadowMaterial opacity={.23}/></mesh>
      <arrowHelper args={[sunlightDirection,undefined,1.15,0xf4b942,.18,.1]} position={[1.7,1.35,1.1]}/>
      <group rotation={[-0.35,angle,0]}>
        <mesh castShadow><boxGeometry args={[3.25,2.2,0.12]}/><meshStandardMaterial color="#91a79f" roughness={0.35} metalness={0.55}/></mesh>
        <mesh position={[0,0,0.071]}><boxGeometry args={[3.12,2.08,0.035]}/><meshStandardMaterial color="#172b39"/></mesh>
        <Instances limit={60}>
          <planeGeometry args={[.285,.3]}/><meshStandardMaterial roughness={.28} metalness={.26}/>
          {Array.from({length:60}, (_, index) => <Instance key={index} position={[(index%10-4.5)*.303,(Math.floor(index/10)-2.5)*.325,.1]} color={index%4===0?"#284b66":"#19354d"}/>)}
        </Instances>
        {flow>0 && <EnergyFlow key={flow} reduce={reduce}/>} 
      </group>
      <OrbitControls enablePan={false} enableZoom={false} enableDamping={false} minPolarAngle={.3} maxPolarAngle={1.7} rotateSpeed={.55}/>
    </Canvas>
  </div><div className="filters"><button type="button" onClick={() => setAngle(angle-0.35)}>Rotate left</button><button type="button" onClick={() => setAngle(angle+0.35)}>Rotate right</button><button type="button" onClick={()=>setFlow(value=>value+1)}>Show energy flow</button></div><p>Gold arrow shows incoming sunlight. The trace illustrates current moving along the module.</p></SceneBoundary>;
}
