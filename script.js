document.addEventListener('DOMContentLoaded', () => {
    // 1. Tab Switching Functionality
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Remove active class from all buttons and content
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Add active class to clicked button
            button.classList.add('active');

            // Show corresponding tab content
            const targetTabId = button.dataset.tab;
            document.getElementById(targetTabId).classList.add('active');

            // NEW: Pause all videos when switching tabs, play reels when switching to reels tab
            if (targetTabId === 'reels') {
                // Find all video elements within the reels tab
                const reelVideos = document.querySelectorAll('#reels .reel-item video');
                reelVideos.forEach(video => {
                    // Mute and play by default for auto-play behavior like Instagram
                    video.muted = true; // Start muted
                    video.loop = true; // Loop
                    video.play().catch(error => {
                        console.error('Auto-play prevented:', error);
                        // Show play button if auto-play is prevented
                        const overlay = video.nextElementSibling; // Get the overlay div
                        if (overlay && overlay.classList.contains('overlay')) {
                            overlay.style.display = 'flex'; // Make sure overlay is visible
                        }
                    });
                });
            } else {
                // Pause all videos in reels tab when switching away
                const allVideos = document.querySelectorAll('.reels-grid video');
                allVideos.forEach(video => {
                    video.pause();
                    video.currentTime = 0; // Reset video to beginning
                });
            }
        });
    });

    // Handle clicks on reel overlays (play button)
    document.querySelectorAll('.reel-item .overlay').forEach(overlay => {
        overlay.addEventListener('click', (event) => {
            // Prevent the click from bubbling up to the reel-item (which opens the modal)
            event.stopPropagation(); 
            const reelItem = overlay.closest('.reel-item');
            const video = reelItem.querySelector('video');

            if (video.paused) {
                video.play().then(() => {
                    overlay.style.display = 'none'; // Hide play button on play
                    video.muted = false; // Unmute when user explicitly plays
                }).catch(error => {
                    console.error('Play prevented by browser:', error);
                    alert('المتصفح منع التشغيل التلقائي. يرجى النقر لتشغيل الفيديو.');
                });
            } else {
                video.pause();
                overlay.style.display = 'flex'; // Show play button on pause
            }
        });
    });

    // Also, handle direct clicks on the video element itself to toggle play/pause
    document.querySelectorAll('.reel-item video').forEach(video => {
        video.addEventListener('click', (event) => {
            event.stopPropagation(); // Prevent modal from opening
            if (video.paused) {
                video.play();
                const overlay = video.nextElementSibling;
                if (overlay && overlay.classList.contains('overlay')) {
                    overlay.style.display = 'none';
                }
            } else {
                video.pause();
                const overlay = video.nextElementSibling;
                if (overlay && overlay.classList.contains('overlay')) {
                    overlay.style.display = 'flex';
                }
            }
        });
    });

    // Initial check for active tab on load (if 'reels' is active by default)
    // Make sure reels start playing if 'reels' tab is active on page load
    const initialActiveTab = document.querySelector('.tab-btn.active');
    if (initialActiveTab && initialActiveTab.dataset.tab === 'reels') {
        const reelVideos = document.querySelectorAll('#reels .reel-item video');
        reelVideos.forEach(video => {
            video.muted = true;
            video.loop = true;
            video.play().catch(error => {
                console.error('Auto-play prevented on load:', error);
                const overlay = video.nextElementSibling;
                if (overlay && overlay.classList.contains('overlay')) {
                    overlay.style.display = 'flex';
                }
            });
        });
    }


    // 2. Follow Button Logic (Frontend Only)
    const followButton = document.getElementById('follow-button');
    if (followButton) {
        followButton.addEventListener('click', () => {
            const isFollowed = followButton.dataset.followed === 'true';
            const followersStat = document.querySelector('.stat-item .stat-number[data-count="15200"]'); // Target followers count
            let currentFollowers = parseInt(followersStat.dataset.count);

            if (isFollowed) {
                // If currently followed, unfollow
                followButton.textContent = 'متابعة';
                followButton.classList.add('primary');
                followButton.dataset.followed = 'false';
                // Decrease followers count (frontend only)
                followersStat.textContent = formatNumber(currentFollowers - 1);
                followersStat.dataset.count = currentFollowers - 1;
                alert('تم إلغاء المتابعة!');
            } else {
                // If not followed, follow
                followButton.textContent = 'متابَع';
                followButton.classList.remove('primary');
                followButton.dataset.followed = 'true';
                // Increase followers count (frontend only)
                followersStat.textContent = formatNumber(currentFollowers + 1);
                followersStat.dataset.count = currentFollowers + 1;
                alert('تمت المتابعة بنجاح!');
            }
            /*
            * Backend Integration Point:
            * هنا تحتاج لإرسال طلب (Fetch API / Axios) إلى الخادم (Backend)
            * لتحديث حالة المتابعة في قاعدة البيانات.
            * مثال: fetch('/api/follow', { method: 'POST', body: JSON.stringify({ userId: 'currentUserId', profileId: 'faureLePageId', action: isFollowed ? 'unfollow' : 'follow' }) })
            */
        });
    }

    // Helper function to format large numbers (e.g., 15200 -> 15.2K)
    function formatNumber(num) {
        if (num >= 1000) {
            return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
        }
        return num;
    }


    // 3. Read More / Less for Bio Description
    const readMoreToggle = document.querySelector('.read-more-toggle');
    const fullDescription = document.querySelector('.full-description');
    const descriptionParagraph = document.querySelector('.profile-bio .description');

    if (readMoreToggle && fullDescription && descriptionParagraph) {
        readMoreToggle.addEventListener('click', () => {
            fullDescription.classList.toggle('hidden');
            if (fullDescription.classList.contains('hidden')) {
                readMoreToggle.textContent = '... المزيد';
            } else {
                readMoreToggle.textContent = '... أقل';
            }
        });
    }

    // 4. Modal for Posts/Reels
    const postItems = document.querySelectorAll('.post-item, .reel-item');
    const modal = document.getElementById('post-modal');
    const modalContent = document.querySelector('.modal-body');
    const closeButton = document.querySelector('.close-button');

    postItems.forEach(item => {
        item.addEventListener('click', (event) => { // Added 'event' parameter
            // Only open modal if the click is on the reel-item itself, not the video or overlay
            // This prevents opening modal when clicking play/pause on video directly in grid
            if (event.target.tagName === 'VIDEO' || event.target.closest('.overlay')) {
                return; // Do nothing if click is on video or its overlay
            }

            const type = item.dataset.type; // 'image' or 'video'
            const src = item.dataset.src;
            const alt = item.querySelector('img') ? item.querySelector('img').alt : ''; // Get alt from img
            const poster = item.dataset.poster; // For video posters

            modalContent.innerHTML = ''; // Clear previous content

            if (type === 'image') {
                const img = document.createElement('img');
                img.src = src;
                img.alt = alt;
                modalContent.appendChild(img);
            } else if (type === 'video') {
                const video = document.createElement('video');
                video.src = src;
                video.controls = true;
                video.autoplay = true; // Auto-play when opened
                video.loop = true; // Loop like Instagram reels
                video.muted = false; // Start unmuted, user can control
                if (poster) {
                    video.poster = poster;
                }
                modalContent.appendChild(video);
            }

            // Add placeholder details (in a real app, these would come from an API)
            const detailsDiv = document.createElement('div');
            detailsDiv.classList.add('modal-post-details');
            detailsDiv.innerHTML = `
                <p><span class="modal-likes">${item.querySelector('.overlay-stat:first-child')?.textContent || 'X'}</span> likes</p>
                <p><span class="modal-comments">${item.querySelector('.overlay-stat:last-child')?.textContent || 'X'}</span> comments</p>
                <p class="modal-description">هذا وصف تفصيلي للمنتج/الريل. في التطبيق الحقيقي، سيتم جلب هذا الوصف ديناميكيًا من قاعدة البيانات. <span class="read-more-modal">... المزيد</span></p>
            `;
            modalContent.appendChild(detailsDiv);

            modal.style.display = 'flex'; // Show modal
            document.body.style.overflow = 'hidden'; // Prevent scrolling background
        });
    });

    closeButton.addEventListener('click', () => {
        modal.style.display = 'none'; // Hide modal
        document.body.style.overflow = 'auto'; // Restore scrolling
        // Stop video if playing
        const videoInModal = modalContent.querySelector('video');
        if (videoInModal) {
            videoInModal.pause();
            videoInModal.currentTime = 0;
        }
    });

    // Close modal if clicked outside content
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
            const videoInModal = modalContent.querySelector('video');
            if (videoInModal) {
                videoInModal.pause();
                videoInModal.currentTime = 0;
            }
        }
    });

    // 5. Placeholder for other button clicks (for demonstration)
    document.getElementById('create-post-btn')?.addEventListener('click', () => {
        alert('زر "إنشاء منشور جديد" تم النقر عليه! (في تطبيق حقيقي، ستفتح واجهة لإنشاء منشور)');
        /* Backend Integration Point:
            * هنا تحتاج لإرسال المستخدم لصفحة إنشاء منشور أو فتح نموذج (modal) لرفع صورة/فيديو.
            * يتطلب Backend لحفظ المحتوى الجديد.
            */
    });

    document.getElementById('menu-btn')?.addEventListener('click', () => {
        alert('زر "القائمة" تم النقر عليه! (في تطبيق حقيقي، ستفتح قائمة جانبية للإعدادات)');
        /* Backend Integration Point:
            * قد يتطلب Backend لجلب إعدادات المستخدم أو معلومات أخرى.
            */
    });

    document.getElementById('message-button')?.addEventListener('click', () => {
        alert('زر "مراسلة" تم النقر عليه! (في تطبيق حقيقي، سيفتح نافذة دردشة)');
        /* Backend Integration Point:
            * يتطلب Backend لنظام الدردشة.
            */
    });

    document.getElementById('email-button')?.addEventListener('click', () => {
        alert('زر "البريد الإلكتروني" تم النقر عليه! (في تطبيق حقيقي، سيفتح تطبيق البريد الإلكتروني)');
        window.location.href = 'mailto:info@faurelepage.com'; // Example to open email client
    });

    document.getElementById('more-actions-button')?.addEventListener('click', () => {
        alert('زر "المزيد من الإجراءات" تم النقر عليه! (في تطبيق حقيقي، ستظهر قائمة منبثقة بخيارات)');
    });

    document.querySelectorAll('.suggested-product-button').forEach(button => {
        button.addEventListener('click', (e) => {
            const productId = e.target.dataset.productId;
            alert(`تم النقر على "عرض المنتج" للمنتج رقم: ${productId}\n(في تطبيق حقيقي، ستنتقل لصفحة تفاصيل المنتج أو تفتح نافذة منبثقة)`);
            /* Backend Integration Point:
                * هنا تحتاج لجلب تفاصيل المنتج من Backend وعرضها.
                */
        });
    });

    // Handle footer icon clicks (simple alerts for now)
    document.querySelectorAll('.instagram-footer .footer-icon').forEach(icon => {
        icon.addEventListener('click', (e) => {
            e.preventDefault(); // Prevent default link behavior
            document.querySelectorAll('.instagram-footer .footer-icon').forEach(i => i.classList.remove('active'));
            icon.classList.add('active');
            
            const ariaLabel = icon.getAttribute('aria-label');
            alert(`تم النقر على أيقونة: ${ariaLabel}\n(في تطبيق حقيقي، ستنتقل لصفحة أخرى أو قسم مختلف)`);
            /* Backend Integration Point:
                * هنا ستحتاج لتغيير محتوى الصفحة ديناميكيًا (SPA - Single Page Application)
                * أو إعادة توجيه المستخدم لصفحة أخرى باستخدام Backend أو Router في Frontend Framework.
                */
        });
    });
});