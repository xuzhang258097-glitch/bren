import { Button, HStack, Image, Link, Script, Text, VStack, Widget, ZStack } from "scripting"
import { CheckIn, readHistory } from "./app_intents"
import { progress } from "./calendar"

const home = "https://xuzhang258097-glitch.github.io/bren/"
const daily = home + "library/?subject=daily"
const state = progress(readHistory())
const { width, height } = Widget.displaySize
const small = Widget.family === "systemSmall"
const scale = small ? Math.min(width / 198, height / 164) : Math.min(width / 360, height / 170)
const p = (points: number) => points * scale

function Tracker() {
  return (
    <VStack alignment="leading" spacing={p(12)}>
      <Text font={{ size: p(23), weight: "semibold" }} foregroundStyle="#17364E" lineLimit={1}>
        {`连续 ${state.streak} 天`}
      </Text>
      <Button buttonStyle="plain" intent={CheckIn(undefined)}>
        <HStack spacing={p(6)} frame={{ width: p(108), height: p(35) }}
          background={{ style: state.checked ? "#D4E5EF" : "#234860", shape: "capsule" }}>
          <Image systemName={state.checked ? "checkmark.circle.fill" : "checkmark.circle"}
            font={p(16)} foregroundStyle={state.checked ? "#234860" : "#FFFFFF"} />
          <Text foregroundStyle={state.checked ? "#234860" : "#FFFFFF"} font={{ size: p(14), weight: "semibold" }}>
            {state.checked ? "已打卡" : "今日打卡"}
          </Text>
        </HStack>
      </Button>
      <HStack spacing={p(6)}>

        {state.slots.map(day => (
          <VStack key={day.label} spacing={p(5)} frame={{ width: p(18) }}>
            <Text font={{ size: p(11), weight: day.current ? "bold" : "regular" }}
              foregroundStyle={day.current ? "#0B6F86" : "#345870"}>{day.label}</Text>
            <Image systemName={day.done ? "checkmark.circle.fill" : day.current ? "circle" : "circle.fill"}
              foregroundStyle={day.current ? "#0B6F86" : "#345870"}
              font={p(day.current || day.done ? 16 : 8)} opacity={day.current || day.done ? 1 : 0.45}
              frame={{ width: p(18), height: p(18) }} />
          </VStack>
        ))}
      </HStack>
    </VStack>
  )
}

function Bren() {
  const frame = { width, height }
  if (small) {
    return <VStack frame={frame} widgetBackground="#EAF3F9" widgetURL={daily}><Tracker /></VStack>
  }
  return (
    <ZStack frame={frame} widgetBackground="#EAF3F9">
      <Image filePath={Script.directory + "/ridge.png"} resizable frame={frame}
        widgetAccentedRenderingMode="fullColor" />
      <HStack spacing={0}>
        <VStack frame={{ width: width * 0.56, height }}><Tracker /></VStack>
        <Link url={daily}>
          <VStack frame={{ width: width * 0.44, height, alignment: "topTrailing" }}>
            <HStack spacing={p(5)} frame={{ width: p(99), height: p(32) }}
              background={{ style: state.checked ? "#234860" : "rgba(255,255,255,0.74)", shape: "capsule" }}
              padding={{ top: p(14), trailing: p(15) }}>
              <Text foregroundStyle={state.checked ? "#FFFFFF" : "#234860"}
                font={{ size: p(13), weight: "semibold" }}>每日一练</Text>
              <Image systemName="arrow.up.right" font={p(12)}
                foregroundStyle={state.checked ? "#FFFFFF" : "#234860"} />
            </HStack>
          </VStack>
        </Link>
      </HStack>
    </ZStack>
  )
}

Widget.present(<Bren />, { policy: "after", date: new Date(state.next + 1000) })
