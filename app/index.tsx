import Attitude from "@/components/attitude";
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text>Edit app/index.tsx to edit this screen.</Text>
      <Attitude x_accel={0} width={800} height={600} instrument_size={600} pitch={10} roll={10}/>
    </View>
  );
}
