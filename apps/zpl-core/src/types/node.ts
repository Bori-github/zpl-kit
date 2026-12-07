import {
  BoxCoreProps,
  CircleCoreProps,
  DiagonalLineCoreProps,
  EllipseCoreProps,
  FieldBlockCoreProps,
  LabelCoreProps,
  LineCoreProps,
  QrCodeCoreProps,
  TextCoreProps,
} from '../renderers';

export type ChildLabelNode =
  | { type: 'text'; props: TextCoreProps }
  | { type: 'fieldBlock'; props: FieldBlockCoreProps }
  | { type: 'line'; props: LineCoreProps }
  | { type: 'box'; props: BoxCoreProps }
  | { type: 'diagonalLine'; props: DiagonalLineCoreProps }
  | { type: 'circle'; props: CircleCoreProps }
  | { type: 'ellipse'; props: EllipseCoreProps }
  | { type: 'qrCode'; props: QrCodeCoreProps };

export interface LabelRootNode {
  type: 'label';
  props: LabelCoreProps;
  children: ChildLabelNode[];
}

export type LabelNode = LabelRootNode | ChildLabelNode;
