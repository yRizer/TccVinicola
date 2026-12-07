import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Dimensions, Platform, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector, ScrollView } from "react-native-gesture-handler";
import Animated, { runOnJS, SlideInDown, SlideOutDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";

type SheetProps = {
    SheetHeight?: number;
    Percentage?: boolean;
    SheetOverDrag?: number;
    onClose?: () => void;
    Close?: boolean;
    description: string;
    SetPosY?: number;
    Expand?: boolean;
    floatingButton?: React.ReactNode;
}

export function SheetDown(
    {
        SheetHeight = 100,
        Percentage = false,
        SheetOverDrag = 30,
        onClose = () => { },
        Close = true,
        description

    }: SheetProps) {

    if (Percentage === true) {
        SheetHeight = DIMENSIONS.height * (SheetHeight / 100);
    }

    const offset = useSharedValue(0);

    function close() {
        onClose()
    }

    const pan = Gesture.Pan().onChange(function (event) {
        const offsetDelta = event.changeY + offset.value;

        const clamp = Math.max(-SheetOverDrag, offsetDelta)

        offset.value = offsetDelta > 0 ? offsetDelta : withSpring(clamp)
    })
        .onFinalize(function () {
            if (Close) {
                if (offset.value < SheetHeight / 3) {
                    offset.value = withSpring(0);
                } else {
                    offset.value = withTiming(SheetHeight, {}, function () {
                        runOnJS(close)();
                    });
                }
            } else {
                offset.value = withSpring(0);
            }
        })

    const translateY = useAnimatedStyle(() => ({
        transform: [{ translateY: offset.value }],
    }))

    return (
        <GestureDetector gesture={pan}>
            <Animated.View
                style={[styles.container, { height: SheetHeight }, translateY]}
                entering={SlideInDown.springify().damping(15)}
                exiting={SlideOutDown}>

                <MaterialCommunityIcons name="minus"
                    size={24}
                    color="#000"
                    style={styles.dragIcon} />

                <Text style={styles.textDescription}>{description}</Text>
            </Animated.View>
        </GestureDetector>
    );
}

export function SheetUp(
    {
        SetPosY = 300,
        Percentage = false,
        SheetOverDrag = 10,
        onClose = () => { },
        Expand = true,
        description,
        floatingButton

    }: SheetProps
) {
    if (Percentage === true) {
        SetPosY = DIMENSIONS.height * (SetPosY / 100);
    }
    const SheetHeight = Percentage === true ? DIMENSIONS.height - 150 : DIMENSIONS.height - SetPosY;

    // Na web o SlideInDown vira uma animação CSS que sobrescreve o translateY da ficha: ela subia
    // até o topo e depois pulava para a posição certa. Lá a entrada é feita pelo próprio offset.
    const isWeb = Platform.OS === 'web';
    const offset = useSharedValue(isWeb ? DIMENSIONS.height : 0);

    useEffect(() => {
        if (isWeb) {
            offset.value = withSpring(0, { damping: 18, stiffness: 120 });
        }
    }, [isWeb, offset]);

    const pan = Gesture.Pan().onChange(function (event) {
        const offsetDelta = event.changeY + offset.value;
        const clamp = Math.min(SheetOverDrag, Math.max(-SheetOverDrag, offsetDelta))

        if (offsetDelta < -SetPosY + 100) {
            offset.value = offsetDelta > -SetPosY + 100 ? offsetDelta : withSpring(-SetPosY + 100 + clamp);
        } else {
            offset.value = offsetDelta < 0 ? offsetDelta : withSpring(clamp)
        }

    })
        .onFinalize(function (event) {
            if (event.velocityY > 2000) {
                offset.value = withSpring(0);
            } else if ((-offset.value > DIMENSIONS.height / 3 || event.velocityY < -2000) && Expand) {
                offset.value = withSpring(-SetPosY + 100);
            } else {
                offset.value = withSpring(0);
            }
        })

    const translateY = useAnimatedStyle(() => ({
        transform: [{ translateY: SetPosY + offset.value }],
    }))

    return (
        <>
            {floatingButton && (
                <Animated.View style={[styles.floatingButtonContainer, translateY]}>
                    {floatingButton}
                </Animated.View>
            )}
            <GestureDetector gesture={pan}>
                <Animated.View
                    style={[styles.container, { height: SheetHeight }, translateY]}
                    entering={isWeb ? undefined : SlideInDown.springify(100).damping(5)}
                    exiting={isWeb ? undefined : SlideOutDown}>
                    <View style={styles.dragIcon} />
                    <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
                        <Text style={styles.textDescription}>{description}</Text>
                    </ScrollView>
                </Animated.View>
            </GestureDetector>
        </>
    );
}

const DIMENSIONS = Dimensions.get('window');

export const styles = StyleSheet.create({
    container: {
        width: DIMENSIONS.width,
        backgroundColor: '#f8f8f8ff',
        position: 'absolute',
        top: 0,
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 10, height: 3 },
        shadowOpacity: 0.5,
        elevation: 5,
    },
    dragIcon: {
        alignSelf: 'center',
        marginTop: 16,
        marginBottom: 16,
        width: 124,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#6d5b19ff',
    },
    textDescription: {
        marginBlock: 16,
        marginInline: 35,
        fontSize: 20,
        color: '#333',
        // alignSelf: 'center',
    },
    floatingButtonContainer: {
        position: 'absolute',
        top: -80, // Posiciona o botão 80px acima do topo do sheet
        right: 20,
        zIndex: 1001,
    }
});