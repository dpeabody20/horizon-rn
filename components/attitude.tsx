import Svg, { Circle, ClipPath, Defs, G, Line, LinearGradient, Path, Polygon, Rect, Stop, Text } from 'react-native-svg';

import { useADAHRSData } from '../hooks/useADAHRS';

const toRad = (deg: number): number => (deg * Math.PI) / 180;

const pitch_scale = 0.015;//mess with until you get what you like
//then mess with these...
const pitch_line_long = 0.10;
const pitch_line_medium = 0.05;
const pitch_line_short = 0.03;
const pitch_text_size = 0.035;
const roll_circle = 0.4;//radius of roll circle as a percentage of instrument size
const roll_line_size = 0.05;
const roll_line_size_sml = 0.025;
const roll_indicator_w = 0.02;
const roll_indicator_h = 0.04;
const trapezoid_start = 1.2;//in percentage size of the triangle
const trapezoid_end = 1.4;
const trapezoid_pitch_lines_begin = 1.8;//similar to previous values, but where the pitch lines should cutoff
const slip_deflection = 0.1;

export interface AttitudeProps {
  width: number;
  height: number;
  instrument_size: number;
  //pitch: number;
  //roll: number;
  //x_accel: number;
  stroke_width?: number;
  top_color?: string;
  bottom_color?: string;
  horizon_color?: string;
}

export default function Attitude({width, height, instrument_size, stroke_width = 2, top_color = "#1c5bd9ff", bottom_color = "#492d0cff", horizon_color = "#4a7adbff"}: AttitudeProps) {
  
  const { pitch, roll, x_accel } = useADAHRSData();
  //const roll = 0;

  //issocolese triange, however the heck you spell it.
  //returned in form of svg three point string
  function triangle(x: number, y: number, w: number, h: number) {
    //first point is at x y, next points
    return `${centerX + x*instrument_size},${centerY - y*instrument_size} 
    ${centerX + (x+w)*instrument_size},${centerY - (y+h)*instrument_size} 
    ${centerX + (x-w)*instrument_size},${centerY - (y+h)*instrument_size}`
  }
  function trapezoid(x: number, y: number, w: number, h: number) {
    //first point is at x y, next points
    return`${centerX + (x-w*trapezoid_start)*instrument_size},${centerY - (y+h*trapezoid_start)*instrument_size} 
    ${centerX + (x+w*trapezoid_start)*instrument_size},${centerY - (y+h*trapezoid_start)*instrument_size} 
    ${centerX + (x+w*trapezoid_end)*instrument_size},${centerY - (y+h*trapezoid_end)*instrument_size} 
    ${centerX + (x-w*trapezoid_end)*instrument_size},${centerY - (y+h*trapezoid_end)*instrument_size}`
  }

  function pitchToY(input_pitch: number):number {
    return input_pitch * pitch_scale * instrument_size;
  }

  function clamp(x: number) {
    return Math.min(Math.max(x, -1), 1);
  }
  const diag = Math.sqrt(width*width + height*height);
  const backgroundSize = diag * 2;
  const halfBackgroundSize = backgroundSize * 0.5

  //const horizon_y = pitch * pitch_scale * height;
  //const horizon_rot = -roll
/*


<style type="text/css">
  {`
    .svg-text {
      font-family: Verdana, sans-serif;
      font-size: ${pitch_text_size*instrument_size}px;
      fill: white;
    }
  `}
</style>


*/
  

  const centerX = width * 0.5;
  const centerY = height * 0.5;

  const bounds = {
    left: 0,
    right: 0,
    top: 0,
    bottom: 0
  }

  return (
        <Svg width={width} height={height}>
          <Defs>
            <ClipPath id="attitude_circle_clip">
              <Circle cx={centerX} cy={centerY} r={instrument_size * roll_circle - 3} fill="white"/>
            </ClipPath>
            <ClipPath id="slip_skid_clip" >{/*clipPathUnits="userSpaceOnUse"*/}
              <Rect x={centerX -halfBackgroundSize} y={centerY - instrument_size * (roll_circle - trapezoid_pitch_lines_begin*roll_indicator_h)} width={backgroundSize} height={height}/>
            </ClipPath>
            <LinearGradient id="grad1" x1="0%" x2="0%" y1="0%" y2="100%">
              <Stop offset="0%" stopColor={top_color} />
              <Stop offset="95%" stopColor={top_color} />
              <Stop offset="100%" stopColor={horizon_color} />
            </LinearGradient>
          </Defs>
            <G transform={`rotate(${-roll}, ${centerX}, ${centerY}) translate(0, ${pitchToY(pitch)})`}>
                {/* sky */}
                <Rect
                    x={centerX - halfBackgroundSize}
                    y={centerY - halfBackgroundSize}
                    width={backgroundSize}
                    height={halfBackgroundSize}
                    fill="url(#grad1)" />
                {/* ground */}
                <Rect
                    x={centerX - halfBackgroundSize}
                    y={centerY}
                    width={backgroundSize}
                    height={halfBackgroundSize}
                    fill={bottom_color} />
                <Line 
                    x1={centerX - halfBackgroundSize}
                    y1={centerY}
                    x2={centerX + halfBackgroundSize}
                    y2={centerY}
                    stroke="white" strokeWidth={stroke_width}
                />
              </G>
              <G clipPath="url(#slip_skid_clip)"><G clipPath="url(#attitude_circle_clip)">
                {/* Pitch Lines */}
                <G transform={`rotate(${-roll}, ${centerX}, ${centerY}) translate(0, ${pitchToY(pitch)})`}>
                  <PitchLine y={pitchToY(2.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(5)} dx={pitch_line_medium*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(7.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(10)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} />
                  <PitchText y={pitchToY(10)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} text="10" instrument_size={instrument_size}/>
                  <PitchLine y={pitchToY(12.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(15)} dx={pitch_line_medium*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(17.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(20)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} />
                  <PitchText y={pitchToY(20)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} text="20" instrument_size={instrument_size}/>
                  <PitchLine y={pitchToY(22.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(25)} dx={pitch_line_medium*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(27.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(30)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} />
                  <PitchText y={pitchToY(30)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} text="30" instrument_size={instrument_size}/>

                  <PitchLine y={pitchToY(-2.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-5)} dx={pitch_line_medium*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-7.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-10)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} />
                  <PitchText y={pitchToY(-10)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} text="10" instrument_size={instrument_size}/>
                  <PitchLine y={pitchToY(-12.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-15)} dx={pitch_line_medium*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-17.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-20)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} />
                  <PitchText y={pitchToY(-20)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} text="20" instrument_size={instrument_size}/>
                  <PitchLine y={pitchToY(-22.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-25)} dx={pitch_line_medium*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-27.5)} dx={pitch_line_short*instrument_size} cx={centerX} cy={centerY} />
                  <PitchLine y={pitchToY(-30)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} />
                  <PitchText y={pitchToY(-30)} dx={pitch_line_long*instrument_size} cx={centerX} cy={centerY} text="30" instrument_size={instrument_size} />
                </G></G>
            </G>
            <G transform={`rotate(${-roll}, ${centerX}, ${centerY})`}>
              {/* Roll Only Group */}
              
              <SemiCircle cx={centerX} cy={centerY} radius={instrument_size * roll_circle} angle={60}/>
              <Polygon points={triangle(0, roll_circle, roll_indicator_w, roll_indicator_h)} fill="white" />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size_sml)} angle={10} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size_sml)} angle={20} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size)} angle={30} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size_sml)} angle={45} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size)} angle={60} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size_sml)} angle={-10} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size_sml)} angle={-20} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size)} angle={-30} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size_sml)} angle={-45} />
              <RollLine cx={centerX} cy={centerY} r1={instrument_size * roll_circle} r2={instrument_size * (roll_circle + roll_line_size)} angle={-60} />
            </G>
            {/* Fixed Group */}
            <Polygon points={triangle(0, roll_circle, roll_indicator_w, -roll_indicator_h)} fill="white" />
            <Polygon points={trapezoid(0, roll_circle, roll_indicator_w, -roll_indicator_h)} fill="white" transform={`translate(${instrument_size * slip_deflection * clamp(x_accel)}, 0)`}/>
            
            <CrossHair cx={centerX} cy={centerY} roll_circle={roll_circle} instrument_size={instrument_size} />
        </Svg>
  )
}

interface PitchLineProps {
  y: number;
  dx: number;
  cx: number;
  cy: number;
  stroke?: string;
  strokeWidth?: number;
}
function PitchLine({y, dx, cx, cy, stroke = "white", strokeWidth = 2}: PitchLineProps) {

  return (
        <Line
            x1={cx - dx}
            y1={cy - y}
            x2={cx + dx}
            y2={cy - y}
            stroke={stroke} strokeWidth={strokeWidth}
        />
    )
}

interface PitchTextProps {
  y: number;
  dx: number;
  cx: number;
  cy:number;
  instrument_size: number
  text: string;
  text_color?: string;
}
function PitchText({y, dx, cx, cy, instrument_size, text, text_color = "white"} : PitchTextProps) {
  const pitch_text_distance = 1.3;
  //dominantBaseline='central'
  return (
    <>
      <Text x={cx + dx*pitch_text_distance} y={cy - y + (pitch_text_size*instrument_size*0.35)} fill={text_color} fontSize={pitch_text_size*instrument_size} fontFamily='Verdana, sans-serif' textAnchor='middle'>{text}</Text>
      <Text x={cx - dx*pitch_text_distance} y={cy - y + (pitch_text_size*instrument_size*0.35)} fill={text_color} fontSize={pitch_text_size*instrument_size} fontFamily='Verdana, sans-serif' textAnchor='middle'>{text}</Text>
    </>
  )
}

interface CrossHairProps {
  cx: number;
  cy: number;
  instrument_size: number;
  roll_circle: number;
  topColor?: string;
  shadow_color?: string;
}
function CrossHair({cx, cy, instrument_size, roll_circle, topColor = "#f0f408ff", shadow_color = "#b8af05ff"}: CrossHairProps) {
  const chevron_width = 0.13
  const chevron_height = 0.05;
  const chevron_hinge_height = 0.03;
  const chevron_shadow_percentage = 0.4;

  function chevron(x: number, y: number, w: number, h: number, hinge_h: number) {
    return`${cx + (x-w)*instrument_size},${cy - (y-h)*instrument_size} 
    ${cx + (x)*instrument_size},${cy - (y)*instrument_size} 
    ${cx + (x+w)*instrument_size},${cy - (y-h)*instrument_size} 
    ${cx + (x)*instrument_size},${cy - (y-hinge_h)*instrument_size}`
  }

  const wing_start = 0.85;//wing start and end are percentages of roll_circle aka the roll circle radius
  const wing_end = 1.1;
  const wing_height = 0.005;

  function wing(x1: number, x2: number, h: number, top: boolean, left: boolean) {
    const ud = top ? 1 : -1;
    const lr = left ? -1 : 1;

    return`${cx + (x1*lr)*instrument_size},${cy} 
    ${cx + (x2*lr)*instrument_size},${cy} 
    ${cx + (x2*lr)*instrument_size},${cy - (h*ud)*instrument_size} 
    ${cx + ((x1+h)*lr)*instrument_size},${cy - (h*ud)*instrument_size}`
  }

  const top_chevron_width = chevron_hinge_height*(1-chevron_shadow_percentage);

  return (
    <>
      <Polygon points={chevron(0, 0, chevron_width, chevron_height, chevron_hinge_height)} fill={shadow_color}/>
      <Polygon points={chevron(0, 0, chevron_width, chevron_height, top_chevron_width)} fill={topColor}/>
      
      <Polygon points={wing(roll_circle*wing_start, roll_circle*wing_end, wing_height, false, true)} fill={shadow_color} stroke={shadow_color}/>
      <Polygon points={wing(roll_circle*wing_start, roll_circle*wing_end, wing_height, false, false)} fill={shadow_color} stroke={shadow_color}/>
      <Polygon points={wing(roll_circle*wing_start, roll_circle*wing_end, wing_height, true, true)} fill={topColor} stroke={topColor}/>
      <Polygon points={wing(roll_circle*wing_start, roll_circle*wing_end, wing_height, true, false)} fill={topColor} stroke={topColor}/>
      
    </>
  )
}

interface RollLineProps {
  angle: number;
  r1: number;
  r2: number;
  cx: number;
  cy: number;
  stroke?: string;
  strokeWidth?: number;
}
function RollLine({angle, r1, r2, cx, cy, stroke = "white", strokeWidth = 2}: RollLineProps) {
  const math_angle = toRad(angle - 90);
  const sin = Math.sin(math_angle);
  const cos = Math.cos(math_angle);

  return (
        <Line
            x1={cx + r1*cos}
            y1={cy + r1*sin}
            x2={cx + r2*cos}
            y2={cy + r2*sin}
            stroke={stroke} strokeWidth={strokeWidth}
        />
    )
}

interface SemiCircleProps {
  cx: number;
  cy: number;
  radius: number;
  angle: number;
  stroke?: string;
  strokeWidth?: number;
}

function SemiCircle({ cx, cy, radius, angle, stroke = "white", strokeWidth = 2}: SemiCircleProps) {

  // Start & end angles in standard circle math
  const startAngle = 90 + angle;
  const endAngle   = 90 - angle;

  const x1 = cx + radius * Math.cos(toRad(startAngle));
  const y1 = cy - radius * Math.sin(toRad(startAngle));

  const x2 = cx + radius * Math.cos(toRad(endAngle));
  const y2 = cy - radius * Math.sin(toRad(endAngle));

  return (
    <Path
      d={`
        M ${x1} ${y1}
        A ${radius} ${radius} 0 0 1 ${x2} ${y2}
      `}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
    />
  );
}