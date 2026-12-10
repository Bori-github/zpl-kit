import { ChildLabelNode, ZplElementContext } from '../types';
import { renderBox } from './box/render';
import { renderCircle } from './circle/render';
import { renderDiagonalLine } from './diagonalLine/render';
import { renderEllipse } from './ellipse/render';
import { renderLine } from './line/render';
import { renderQrCode } from './qrCode/render';
import { renderFieldBlock, renderText } from './text/render';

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
      return renderQrCode(node.props, context);
  }
}
