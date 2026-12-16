import { Component, Input } from '@angular/core';
import { GenericElement } from '../../models/evt-models';
import { register } from '../../services/component-register.service';
import { EvtDynamicComponent } from '../components-mixins';

@Component({
  selector: 'evt-generic-element',
  host: { '[class.tei-columns]': 'data?.hasColumns' },
  templateUrl: './generic-element.component.html',
  styleUrls: ['./generic-element.component.scss'],
})
@register(GenericElement)
export class GenericElementComponent extends EvtDynamicComponent {
  @Input() data: GenericElement;
}
