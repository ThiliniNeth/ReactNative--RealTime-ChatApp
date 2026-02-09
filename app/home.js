import { Alert, Image, Pressable, StyleSheet, Text, View, TextInput } from "react-native";
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from "expo-font";
import { useEffect, useState } from 'react';
import { FontAwesome6 } from '@expo/vector-icons';
import { StatusBar } from "expo-status-bar";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { ImageBackground } from 'react-native';

SplashScreen.preventAutoHideAsync();

export default function Home() {
    const [getChatArray, setChatArray] = useState([]);
    const [loaded, error] = useFonts({
        "Inter_18pt-Bold": require("../assets/fonts/Inter_18pt-Bold.ttf"),
        "PlaywriteDEGrund-Light": require("../assets/fonts/PlaywriteDEGrund-Light.ttf"),
        "GowunBatang-Bold": require("../assets/fonts/GowunBatang-Bold.ttf"),
    });

    const [searchText, setSearchText] = useState('');

    useEffect(() => {
        async function fetchData() {
            let userJson = await AsyncStorage.getItem("user");
            let user = JSON.parse(userJson);

            let response = await fetch("http://192.168.186.235:8080/SmartChat/LoadHomeData?id=" + user.id);

            if (response.ok) {
                let json = await response.json();
                if (json.success) {
                    let chatArray = json.jsonChatArray;
                    setChatArray(chatArray);
                }
            }
        }
        fetchData();
    }, []);

    useEffect(() => {
        if (loaded || error) {
            SplashScreen.hideAsync();
        }
    }, [loaded, error]);

    if (!loaded && !error) {
        return null;
    }

    const handleLogout = async () => {
        await AsyncStorage.removeItem("user");
        router.replace("/signup");
    };

    const filteredChats = getChatArray.filter(chat =>
        chat.other_user_name.toLowerCase().includes(searchText.toLowerCase())
    );

    return (
        <ImageBackground source={require("../assets/Images/bg1.jpg")} style={stylesheet.view1}>
            <StatusBar hidden={true} />

            {/* Top Bar with App Name, Camera, Search, and Logout Button */}
            <View style={stylesheet.topBar}>
                {/* Left Side: Camera and Search Icons */}
                <View style={stylesheet.leftIcons}>
                    <Pressable style={stylesheet.icon}>
                        <FontAwesome6 name={"camera"} size={24} color="black" />
                    </Pressable>
                </View>

                {/* Center: App Name */}
                <Text style={stylesheet.appName}>ChatMe</Text>

                <Pressable onPress={handleLogout} style={stylesheet.icon}>
                    <FontAwesome6 name={"person"} size={24} color="black" />
                </Pressable>

                {/* Right Side: Logout Icon */}
                
            </View>

            {/* Search Bar */}
            <TextInput 
                style={stylesheet.searchInput} 
                placeholder="Search Friends..." 
                value={searchText} 
                onChangeText={setSearchText} 
            />

            {/* Chat List */}
            <FlashList
                data={filteredChats}  // Use filteredChats for rendering
                renderItem={({ item }) => (
                    <Pressable style={stylesheet.view5}
                        onPress={() => {
                            router.push({
                                pathname: "/chat",
                                params: item
                            });
                        }}
                    >
                        <View style={item.other_user_status == 1 ? stylesheet.view6_2 : stylesheet.view6_1}>
                            {item.avatar_image_found ? (
                                <Image
                                    source={{ uri: "http://192.168.186.235:8080/SmartChat/AvatarImages/" + item.other_user_mobile + ".png" }}
                                    contentFit="contain"
                                    style={stylesheet.image1}
                                />
                            ) : (
                                <Text style={stylesheet.text6}>{item.avatar_image_letter}</Text>
                            )}
                        </View>

                        <View style={stylesheet.view4}>
                            <Text style={stylesheet.text1}>{item.other_user_name}</Text>
                            <Text style={stylesheet.text4} numberOfLines={1}>{item.message}</Text>

                            <View style={stylesheet.view7}>
                                <Text style={stylesheet.text5}>{item.datetime}</Text>
                                <FontAwesome6 name={"check"} size={18} color={item.chat_status_id == 1 ? "green" : "blue"} />
                            </View>
                        </View>
                    </Pressable>
                )}
                estimatedItemSize={200}
            />
        </ImageBackground>
    );
}

const stylesheet = StyleSheet.create({
    view1: {
        flex: 1,
        paddingVertical: 30,
        paddingHorizontal: 25,
    },
    text1: {
        fontFamily: "Inter_18pt-Bold",
        fontSize: 22,
    },
    text2: {
        fontFamily: "GowunBatang-Bold",
        fontSize: 16,
    },
    text3: {
        fontFamily: "GowunBatang-Bold",
        fontSize: 14,
        alignSelf: "flex-end",
    },
    view4: {
        flex: 1,
    },
    view5: {
        marginTop: 20,
        flexDirection: "row",
        marginVertical: 10,
        columnGap: 20,
    },
    view6_1: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "white",
        borderStyle: "dotted",
        borderWidth: 4,
        borderColor: "orange",
        justifyContent: "center",
        alignItems: "center",
    },
    view6_2: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: "white",
        borderStyle: "dotted",
        borderWidth: 4,
        borderColor: "green",
        justifyContent: "center",
        alignItems: "center",
    },
    text4: {
        fontFamily: "GowunBatang-Bold",
        fontSize: 16,
        overflow: "hidden",
        height: 20,
    },
    text5: {
        fontFamily: "GowunBatang-Bold",
        fontSize: 14,
        alignSelf: "flex-end",
    },
    view7: {
        flexDirection: "row",
        columnGap: 10,
        alignSelf: "flex-end",
        alignItems: "center",
    },
    text6: {
        fontFamily: "Inter_18pt-Bold",
        fontSize: 32,
        color: "red",
    },
    image1: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: "white",
        justifyContent: "center",
        alignSelf: "center",
    },
    topBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 15,
        position: 'absolute',
        top: 20,
        left: 0,
        right: 0,
        zIndex: 1, 
    },
    leftIcons: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        marginHorizontal: 10,
    },
    appName: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'black',
    },
    searchInput: {
        height: 40,
        borderColor: 'gray',
        borderWidth: 1,
        borderRadius: 5,
        paddingHorizontal: 10,
        marginTop: 80,  // Adjusted to position below top bar
        marginBottom: 10,
    },
});
