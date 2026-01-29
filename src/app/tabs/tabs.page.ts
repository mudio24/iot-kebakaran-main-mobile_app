import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    IonTabs,
    IonTabBar,
    IonTabButton,
    IonIcon,
    IonLabel,
    IonRouterOutlet
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
    home,
    homeOutline,
    list,
    listOutline,
    informationCircle,
    informationCircleOutline
} from 'ionicons/icons';

@Component({
    selector: 'app-tabs',
    templateUrl: './tabs.page.html',
    styleUrls: ['./tabs.page.scss'],
    standalone: true,
    imports: [
        CommonModule,
        IonTabs,
        IonTabBar,
        IonTabButton,
        IonIcon,
        IonLabel,
        IonRouterOutlet
    ]
})
export class TabsPage {
    constructor() {
        addIcons({
            home,
            homeOutline,
            list,
            listOutline,
            informationCircle,
            informationCircleOutline
        });
    }
}
