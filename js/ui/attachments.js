import { getImage } from '../images.js';
import {
    esc,
    number
} from './format.js';
import { modal } from './components.js';

export async function attachmentCards(container, attachments, editable = false, onRemove = () => {}, ctx) {
    if (!container) {
        return;
    }

    container.innerHTML = '';

    for (const file of attachments) {
        const item = document.createElement('div');
        item.className = 'attachment';
        item.innerHTML = `
            <p>${esc(file.name)}</p>
            <small>${number(file.size / 1024)} KB</small>
        `;
        container.append(item);

        try {
            const blob = await getImage(file.id);

            if (blob) {
                const src = URL.createObjectURL(blob);
                ctx?.addCleanup(() => {
                    URL.revokeObjectURL(src);
                });

                const img = document.createElement('img');
                img.src = src;
                img.alt = 'Ảnh bài làm: ' + file.name;

                const viewButton = document.createElement('button');
                viewButton.type = 'button';
                viewButton.setAttribute('aria-label', 'Phóng to ' + file.name);
                viewButton.append(img);
                viewButton.onclick = () => {
                    const dialog = modal('Ảnh bài làm', '');
                    const large = img.cloneNode();
                    large.className = 'image-large';
                    dialog.append(large);
                };

                item.prepend(viewButton);
            } else {
                const notice = document.createElement('p');
                notice.textContent = 'Ảnh không có trên trình duyệt này.';
                item.append(notice);
            }
        } catch (error) {
            const errorText = document.createElement('p');
            errorText.textContent = error.message;
            item.append(errorText);
        }

        if (editable) {
            const removeButton = document.createElement('button');
            removeButton.type = 'button';
            removeButton.textContent = 'Xóa ảnh';
            removeButton.onclick = () => {
                onRemove(file.id);
            };
            item.append(removeButton);
        }
    }
}
