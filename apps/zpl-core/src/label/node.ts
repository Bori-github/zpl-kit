import type { ZplElementContext } from '../shared/types';
import { renderBox } from '../renderers/box/render';
import type { BoxCoreProps } from '../renderers/box/types';
import { renderCircle } from '../renderers/circle/render';
import type { CircleCoreProps } from '../renderers/circle/types';
import { renderCode128 } from '../renderers/code128/render';
import type { Code128CoreProps } from '../renderers/code128/types';
import { renderComment } from '../renderers/comment/render';
import type { CommentCoreProps } from '../renderers/comment/types';
import { renderDataMatrix } from '../renderers/dataMatrix/render';
import type { DataMatrixCoreProps } from '../renderers/dataMatrix/types';
import { renderDiagonalLine } from '../renderers/diagonalLine/render';
import type { DiagonalLineCoreProps } from '../renderers/diagonalLine/types';
import { renderEan13 } from '../renderers/ean13/render';
import type { Ean13CoreProps } from '../renderers/ean13/types';
import { renderEllipse } from '../renderers/ellipse/render';
import type { EllipseCoreProps } from '../renderers/ellipse/types';
import { renderLine } from '../renderers/line/render';
import type { LineCoreProps } from '../renderers/line/types';
import { renderQrCode } from '../renderers/qrCode/render';
import type { QrCodeCoreProps } from '../renderers/qrCode/types';
import { renderFieldBlock, renderText } from '../renderers/text/render';
import type { FieldBlockCoreProps, TextCoreProps } from '../renderers/text/types';
import type { LabelCoreProps } from './types';

export type ChildLabelNode =
  | { type: 'text'; props: TextCoreProps }
  | { type: 'fieldBlock'; props: FieldBlockCoreProps }
  | { type: 'line'; props: LineCoreProps }
  | { type: 'box'; props: BoxCoreProps }
  | { type: 'diagonalLine'; props: DiagonalLineCoreProps }
  | { type: 'circle'; props: CircleCoreProps }
  | { type: 'ellipse'; props: EllipseCoreProps }
  | { type: 'qrCode'; props: QrCodeCoreProps }
  | { type: 'code128'; props: Code128CoreProps }
  | { type: 'ean13'; props: Ean13CoreProps }
  | { type: 'dataMatrix'; props: DataMatrixCoreProps }
  | { type: 'comment'; props: CommentCoreProps };

export interface LabelRootNode {
  type: 'label';
  props: LabelCoreProps;
  children: ChildLabelNode[];
}

export type LabelNode = LabelRootNode | ChildLabelNode;

export function renderChildren(nodes: ChildLabelNode[], context: ZplElementContext): string[] {
  return nodes.map((node) => renderChildNode(node, context));
}

export function renderChildNode(node: ChildLabelNode, context: ZplElementContext): string {
  switch (node.type) {
    case 'text':
      return renderText(node.props, context);
    case 'fieldBlock':
      return renderFieldBlock(node.props, context);
    case 'line':
      return renderLine(node.props);
    case 'box':
      return renderBox(node.props);
    case 'diagonalLine':
      return renderDiagonalLine(node.props);
    case 'circle':
      return renderCircle(node.props);
    case 'ellipse':
      return renderEllipse(node.props);
    case 'qrCode':
      return renderQrCode(node.props);
    case 'code128':
      return renderCode128(node.props, context);
    case 'ean13':
      return renderEan13(node.props, context);
    case 'dataMatrix':
      return renderDataMatrix(node.props, context);
    case 'comment':
      return renderComment(node.props);
  }
}
