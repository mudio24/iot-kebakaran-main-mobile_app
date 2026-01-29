import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonAvatar,
    IonChip
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
    informationCircle,
    flame,
    logoGithub,
    people,
    code,
    hardwareChip,
    globe,
    shield,
    checkmarkCircle
} from 'ionicons/icons';
import { environment } from '../../../environments/environment';

@Component({
    selector: 'app-about',
    templateUrl: './about.page.html',
    styleUrls: ['./about.page.scss'],
    standalone: true,
    imports: [
        CommonModule,
        IonHeader,
        IonToolbar,
        IonTitle,
        IonContent,
        IonCard,
        IonCardHeader,
        IonCardTitle,
        IonCardContent,
        IonIcon,
        IonList,
        IonItem,
        IonLabel,
        IonAvatar,
        IonChip
    ]
})
export class AboutPage {
    appName = environment.appName;
    appVersion = environment.appVersion;
    teamName = environment.teamName;

    // Features list
    features = [
        {
            icon: 'shield',
            title: 'Monitoring Realtime',
            description: 'Pantau status keamanan secara langsung dengan update setiap 5 detik'
        },
        {
            icon: 'hardware-chip',
            title: 'Integrasi IoT',
            description: 'Terhubung dengan sensor ESP8266/ESP32 melalui REST API'
        },
        {
            icon: 'checkmark-circle',
            title: 'Notifikasi Status',
            description: 'Indikator visual yang jelas untuk status AMAN dan BAHAYA'
        },
        {
            icon: 'globe',
            title: 'Akses Mudah',
            description: 'Aplikasi Android yang dapat diakses kapan saja dan dimana saja'
        }
    ];

    // Tech stack
    techStack = [
        { name: 'Ionic', color: '#3880ff' },
        { name: 'Angular', color: '#dd1b16' },
        { name: 'Capacitor', color: '#119eff' },
        { name: 'TypeScript', color: '#3178c6' },
        { name: 'RxJS', color: '#b7178c' },
        { name: 'Laravel', color: '#ff2d20' }
    ];

    constructor() {
        addIcons({
            informationCircle,
            flame,
            logoGithub,
            people,
            code,
            hardwareChip,
            globe,
            shield,
            checkmarkCircle
        });
    }
}
