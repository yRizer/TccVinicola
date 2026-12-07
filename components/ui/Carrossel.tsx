import React, { useRef } from "react";
import {
    Animated,
    Dimensions,
    ImageBackground,
    ScrollView,
    Text,
    View
} from "react-native";

// Hooks não podem ser chamados fora de componente (e useAnimatedValue não existe no
// react-native-web, a tela do QR quebrava na web): as medidas vêm do Dimensions e o valor
// animado é criado dentro do componente e compartilhado com os pontos de navegação.
const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
let scrollX = new Animated.Value(0);


export function Carrossel({ images, width, height }: CarrosselProps) {
    const scrollRef = useRef(new Animated.Value(0));
    scrollX = scrollRef.current;

    return (
        <ScrollView
            horizontal={true}
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={Animated.event([
                {
                    nativeEvent: {
                        contentOffset: {
                            x: scrollX,
                        },
                    },
                },
            ], { useNativeDriver: false })}
            scrollEventThrottle={1}>
            {images.map((image, imageIndex) => {
                return (
                    <View
                        style={{ width: width, height: height, backgroundColor: image.color }}
                        key={imageIndex}>
                        <Text style={styles.title}>{image.title}</Text>
                    </View>
                );
            })}
        </ScrollView>
    )
}

export function CarrosselImages({ images, width, height, heightPercentage = false }: CarrosselImagesProps) {
    const scrollRef = useRef(new Animated.Value(0));
    scrollX = scrollRef.current;
    if (heightPercentage) {
        height = windowHeight * (height / 100);
    }
    return (
        <ScrollView
            style={{ width: width, height: height }}
            horizontal={true}
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={Animated.event([
                {
                    nativeEvent: {
                        contentOffset: {
                            x: scrollX,
                        },
                    },
                },
            ], { useNativeDriver: false })}
            scrollEventThrottle={1}>
            {images.map((source, index) => {
                return (
                    <ImageBackground
                        source={{ uri: source }}
                        style={{ width: width, height: height }}
                        key={index}>
                    </ImageBackground>
                )
            })}
        </ScrollView>
    )
};

export function NavigationDots({ images }: DotsProps) {
    const dots = images.map((image, imageIndex) => {
        const flex = scrollX.interpolate({
            inputRange: [
                windowWidth * (imageIndex - 1),
                windowWidth * imageIndex,
                windowWidth * (imageIndex + 1),
            ],
            outputRange: [1, 3, 1],
            extrapolate: 'clamp',
        });
        const opacity = scrollX.interpolate({
            inputRange: [
                windowWidth * (imageIndex - 1),
                windowWidth * imageIndex,
                windowWidth * (imageIndex + 1),],
            outputRange: [0.5, 1, 0.5],
            extrapolate: 'clamp',
        });
        return (
            <Animated.View
                key={imageIndex}
                style={[styles.normalDot, { flex, opacity }]}
            />
        );
    })

    return (dots)
}

import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    scrollContainer: {
        width: 400,
        borderRadius: 16,
        height: 'auto',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    normalDot: {
        flex: 1,
        height: 3,
        borderRadius: 4,
        backgroundColor: '#f5f5f5ff',
        marginHorizontal: 4,
    },
    indicatorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    title: {
        color: '#000',
        fontSize: 24,
    }
});

type CarrosselProps = {
    images: any[];
    width: number;
    height: number;
};

type DotsProps = {
    images: Array<{
        title: string,
        color: string,
    }>;
}

type CarrosselImagesProps = {
    images: any[];
    width: number;
    height: number;
    heightPercentage?: boolean;
}
