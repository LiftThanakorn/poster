import { useEffect, useRef } from 'react';
import { Image as KonvaImage, Text, Transformer } from 'react-konva';
import { useCanvasImage } from './editorUtils';

export default function EditorElement({ item, selected, onSelect, onChange }) {
    const shapeRef = useRef(null);
    const transformerRef = useRef(null);
    const image = useCanvasImage(item.type === 'image' || item.type === 'qr' ? item.src : null);

    useEffect(() => {
        if (selected && transformerRef.current && shapeRef.current) {
            transformerRef.current.nodes([shapeRef.current]);
            transformerRef.current.getLayer()?.batchDraw();
        }
    }, [selected]);

    const commitTransform = () => {
        const node = shapeRef.current;
        if (!node) return;

        const scaleX = node.scaleX();
        const scaleY = node.scaleY();
        node.scaleX(1);
        node.scaleY(1);

        if (item.type === 'text') {
            onChange({
                ...item,
                x: node.x(),
                y: node.y(),
                width: Math.max(80, node.width() * scaleX),
                fontSize: Math.max(10, item.fontSize * scaleY),
                rotation: node.rotation(),
            });
            return;
        }

        const minDimension = item.type === 'qr' ? 64 : 20;
        onChange({
            ...item,
            x: node.x(),
            y: node.y(),
            width: Math.max(minDimension, node.width() * scaleX),
            height: Math.max(minDimension, node.height() * scaleY),
            rotation: node.rotation(),
        });
    };

    const commonProps = {
        ref: shapeRef,
        x: item.x,
        y: item.y,
        rotation: item.rotation || 0,
        opacity: item.opacity ?? 1,
        draggable: true,
        onClick: onSelect,
        onTap: onSelect,
        onDragEnd: (event) => onChange({
            ...item,
            x: event.target.x(),
            y: event.target.y(),
        }),
        onTransformEnd: commitTransform,
    };

    return (
        <>
            {item.type === 'text' ? (
                <Text
                    {...commonProps}
                    text={item.text}
                    width={item.width}
                    fontSize={item.fontSize}
                    fill={item.fill}
                    fontFamily={item.fontFamily}
                    fontStyle={item.fontStyle || 'normal'}
                    textDecoration={item.textDecoration || ''}
                    align={item.align || 'left'}
                    lineHeight={1.2}
                />
            ) : (
                <KonvaImage
                    {...commonProps}
                    image={image}
                    width={item.width}
                    height={item.height}
                />
            )}

            {selected && (
                <Transformer
                    ref={transformerRef}
                    name="editor-transformer"
                    rotateEnabled
                    flipEnabled={false}
                    keepRatio={item.type === 'image' || item.type === 'qr'}
                    enabledAnchors={
                        item.type === 'qr'
                            ? ['top-left', 'top-right', 'bottom-left', 'bottom-right']
                            : undefined
                    }
                    boundBoxFunc={(oldBox, newBox) => {
                        const minDimension = item.type === 'qr' ? 64 : 20;
                        return newBox.width < minDimension || newBox.height < minDimension ? oldBox : newBox;
                    }}
                />
            )}
        </>
    );
}
