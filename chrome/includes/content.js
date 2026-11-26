var hidden_authors = [];
$(document).ready(function (){
    console.log('let-nosunny loaded successfully');
    var page_container = $('#Frame');
    hidden_authors = localStorage.getItem('hidden_authors');
    if (hidden_authors) {
        hidden_authors = JSON.parse(hidden_authors);
    } else {
        hidden_authors = ['yoursunny', 'tototo', 'DeadlyChemist', 'levi', 'jmgcaguicla'];
    }
    if (hidden_authors.includes('risharde')) {
        hidden_authors.splice(hidden_authors.indexOf('risharde'), 1);
    }
    localStorage.setItem('hidden_authors', JSON.stringify(hidden_authors));
    // Go through each post
    hidden_authors.forEach(function(author) {
        $(document).find('.Author a[title="' + author + '"]').closest('.ItemComment').fadeOut(200);
    });
    setup_top_menu();
    function setup_top_menu() {
        var menu_html = '<div id="top_menu_extension" style="padding:10px; background-color:#005133b8; border-bottom:1px solid #ccc;">';
        menu_html += '<button class="notsunny-button" id="notsunny-list-morons">🤡 List all morons</button>';
        menu_html += '<button class="notsunny-button" id="notsunny-block-moron">🤡 Block moron</button>';
        menu_html += '<button class="notsunny-button" id="notsunny-unblock-moron">😊 Unblock moron</button>';
        menu_html += '<span class="blocked_morons_count" style="color:#fff; margin-left:20px;">Blocked morons: ' + hidden_authors.length + '</span>';
        menu_html += '<button class="notsunny-button" style="margin-left: 20px;" id="notsunny-extract-links">Extract links</button>';
        menu_html += '<button class="notsunny-button" style="margin-left: 20px;" id="notsunny-stream-links">Stream links</button>';
        menu_html += '</div>';
        $(page_container).prepend(menu_html);
    }

    var style = '';
    style += '<style>';
    style += '.notsunny-button {';
    style += '  background-color: #60a94e;';
    style += '  border: 1px solid #205d46;';
    style += '  padding: 5px;';
    style += '  border-radius: 5px;';
    style += '  color: #FFFFFF;';
    style += '  margin-right: 3px;';
    style += '  cursor: pointer;';
    style += '}';
    style += `
    #notsunny-right-sidebar {
        position: fixed;
        top: 50px;
        right: 10px;
        height: 80vh;
        width: 300px;
        padding: 20px;
        z-index: 1000;
        color: #fff;
        overflow-y: auto;
        border-left: 5px solid #6ad28b;
        border-top: 5px solid #79eab2;
        border-bottom: 5px solid #96efbb;
        background-color: #60a96d;
        border-radius: 20px;
    }
    #notsunny-right-sidebar a {
        color: #fff200 !important;
    }
    `;
    style += '</style>';
    $('body').append(style);

    $(document).on('click', '#notsunny-stream-links', function() {
        notsunny_right_sidebar_setup();
        // Your code to load the page and get the page number goes here
        var url_slash_parts = window.location.href.split('/');
        var last_url_slash_part = url_slash_parts[url_slash_parts.length - 1];
        if (last_url_slash_part.startsWith('p')) {
            current_stream_links_page_no = parseInt(last_url_slash_part.substring(1));
            // Get the base URL without the page number
            current_stream_links_base_url = window.location.href.substring(0, window.location.href.lastIndexOf('/'));
        }
        else {
            current_stream_links_page_no = 1;
            // Get the base URL without any page number
            current_stream_links_base_url = window.location.href;
        }

        setInterval(stream_links, 10000); // 10 seconds
        stream_links();
    });

    var current_stream_links_page_no = 1;
    var current_stream_links_page_no_last = 0;
    var current_stream_links_base_url = '';
    
    function stream_links() {


        // Always check for the last page no
        $.ajax({
            url: window.location.href,
            method: 'GET',
            success: function(response) {
                // Process the response to get the page number or any other data
                // console.log('Page data:' + response);
                var parser = new DOMParser();
                var virtual_doc = parser.parseFromString(response, 'text/html');
                var pager_number_container = virtual_doc.querySelector('#PagerAfter');
                var pager_number_links = $(pager_number_container).find('a.LastPage');
                var last_page_number = pager_number_links.last()[0];
                var content_html = '';
                if (last_page_number) {
                    console.log('Last page number: ' + last_page_number.textContent);
                    current_stream_links_page_no_last = parseInt(last_page_number.textContent);
                }
                if (current_stream_links_page_no_last - current_stream_links_page_no > 10) {
                    notsunny_right_sidebar_setup();
                    notsunny_right_sidebar("You need to be at most 10 pages before the last page for this to work. We don't want to hammer LET too hard.");
                    return; // Stop further processing if too far from the last page
                }
                stream_links_page();
            }
        });

        
    }

    function stream_links_page() {
        var last_page_checked = false;
        // Your code to load the page and get the page number goes here
        console.log('while ' + (current_stream_links_page_no + 1) + ' < ' + (current_stream_links_page_no_last + 1));
        while ((current_stream_links_page_no + 1) < (current_stream_links_page_no_last + 2) || last_page_checked == false) {
            // Cater for last page scenario
            if (current_stream_links_page_no + 1 == current_stream_links_page_no_last + 2) {
                current_stream_links_page_no = current_stream_links_page_no - 1;
                $('.exlinks-' + current_stream_links_page_no).css('font-size', '20px').css('margin-bottom', '10px').text('🔄 Refreshing...').fadeOut(2000);
            }

            var url = current_stream_links_base_url + '/p' + current_stream_links_page_no;
            console.log('Loading URL: ' + url);
            $.ajax({
                url: url,
                method: 'GET',
                async: false,
                success: function(response) {
                    if (current_stream_links_page_no + 1 == current_stream_links_page_no_last + 2) {
                        current_stream_links_page_no = current_stream_links_page_no - 1;
                        $('.exlinks-' + current_stream_links_page_no).remove();
                    }
                    // Process the response to get the page number or any other data
                    // console.log('Page data:' + response);
                    var parser = new DOMParser();
                    var virtual_doc = parser.parseFromString(response, 'text/html');
                    // var pager_number_container = virtual_doc.querySelector('#PagerAfter');

                    // Get time as timestamp
                    var current_time = new Date().getTime();

                    // Prepend links to the top
                    var content_html = '';
                    $(virtual_doc).find('.Item-Body a').each(function() {
                        var href = $(this).attr('href');
                        var text = $(this).text().trim();
                        if (
                            !href.includes('/profile') &&
                            !href.includes('#Comment') &&
                            !href.includes('Comment_') &&
                            !href.includes('aff=') &&
                            !href.includes('affid=') &&
                            !href.includes('affiliate=')
                        ) 
                        {
                            content_html += '<li><a href="' + href + '" target="_blank">' + text + '</a></li>';
                        }
                    });
                    if (content_html === '') {
                        content_html = '<li style="font-size: 9px;"><i>No links found on this page.</i></li>';
                    }
                    
                    content_html = '<div class="exlinks-' + current_stream_links_page_no + '"><h3 style="padding: 0px; margin: 0px;">Extracted Links [Page ' + current_stream_links_page_no + ']</h3><div style="font-size: 9px;">' + new Date(current_time).toLocaleString() + '</div><ul>' + content_html + '</ul><hr /></div>';
                    notsunny_right_sidebar_prepend(content_html);

                    console.log("Page data received");
                    current_stream_links_page_no++;
                }
            });
            if (current_stream_links_page_no + 1 == current_stream_links_page_no_last + 2) {
                last_page_checked = true;
                break;
            }
        }
        
    }



    $(document).on('click', '#notsunny-extract-links', function() {
      var content_html = '';
      $(document).find('.Item-Body a').each(function() {
        var href = $(this).attr('href');
        var text = $(this).text().trim();
        if (
                            !href.includes('/profile') &&
                            !href.includes('#Comment') &&
                            !href.includes('Comment_') &&
                            !href.includes('aff=') &&
                            !href.includes('affid=') &&
                            !href.includes('affiliate=')
        ) {
          content_html += '<li><a href="' + href + '" target="_blank">' + text + '</a></li>';
        }
      });
      
      content_html = '<h3>Extracted Links:</h3><ul>' + content_html + '</ul>';
      notsunny_right_sidebar(content_html);
    });

    $(document).on('click', '#notsunny-list-morons', function() {
        var content_html = '<h3>Blocked Morons:</h3><ul>';
        hidden_authors.forEach(function(author) {
            content_html += '<li>' + author + '</li>';
        });
        content_html += '</ul>';
        notsunny_center_modal(content_html);
    });

    $(document).on('click', '#notsunny-block-moron', function() {
        var content_html = '<label for="notsunny-author-input">Enter the username of the moron to block:</label><br>';
        content_html += '<input type="text" id="notsunny-author-input" name="notsunny-author-input"><br>';
        content_html += '<button class="notsunny-button" id="notsunny-confirm-block">Block</button>';
        notsunny_center_modal(content_html);
    });

    $(document).on('click', '#notsunny-unblock-moron', function() {
        var content_html = '<label for="notsunny-author-unblock-input">Enter the username of the moron to unblock:</label><br>';
        content_html += '<input type="text" id="notsunny-author-unblock-input" name="notsunny-author-unblock-input"><br>';
        content_html += '<button class="notsunny-button" id="notsunny-confirm-unblock">Unblock</button>';
        notsunny_center_modal(content_html);
    });

    $(document).on('click', '#notsunny-confirm-block', function() {
        var author_to_block = $('#notsunny-author-input').val().trim();
        if (hidden_authors.includes('risharde')) { return; }
        if (hidden_authors.includes(author_to_block)) { alert('This moron is already blocked!'); return; }
        if (author_to_block && !hidden_authors.includes(author_to_block)) {
            hidden_authors.push(author_to_block);
            localStorage.setItem('hidden_authors', JSON.stringify(hidden_authors));
            $(document).find('.Author a[title="' + author_to_block + '"]').closest('.ItemComment').fadeOut(200);
            $('#top_menu_extension .blocked_morons_count').text('Blocked morons: ' + hidden_authors.length);
        }
        $('#notsunny-modal-overlay').remove();
        console.log('hidden_authors:', hidden_authors);
    });
    $(document).on('click', '#notsunny-confirm-unblock', function() {
        var author_to_unblock = $('#notsunny-author-unblock-input').val().trim();
        console.log('Unblocking author: ' + author_to_unblock);
        if (author_to_unblock && hidden_authors.includes(author_to_unblock)) {
            hidden_authors.splice(hidden_authors.indexOf(author_to_unblock), 1);
            localStorage.setItem('hidden_authors', JSON.stringify(hidden_authors));
            $(document).find('.Author a[title="' + author_to_unblock + '"]').closest('.ItemComment').fadeIn(200);
            $('#top_menu_extension .blocked_morons_count').text('Blocked morons: ' + hidden_authors.length);
        }
        $('#notsunny-modal-overlay').remove();
        console.log('hidden_authors:', hidden_authors);
    });

    $(document).on('click', '#notsunny-modal-close', function() {
        $('#notsunny-modal-overlay').remove();
    });

    $(document).on('click', '#notsunny-right-sidebar-close', function() {
        $('#notsunny-right-sidebar').remove();
    });

    function notsunny_right_sidebar(content_html) {
        notsunny_right_sidebar_setup()
        $('#notsunny-right-sidebar .content_html').html(content_html);
    }

    function notsunny_right_sidebar_setup() {
        var sidebar_html = '';
        if ($('#notsunny-right-sidebar').length == 0) {
            sidebar_html = '<div id="notsunny-right-sidebar">';
            sidebar_html += '<div>';
            sidebar_html += '<button class="notsunny-button" id="notsunny-right-sidebar-close">Close</button>';
            sidebar_html += '</div>';
            sidebar_html += '<div style="margin-top: 10px;" class="content_html">'
            sidebar_html += '';
            sidebar_html += '</div>';
            sidebar_html += '</div>';
            $('body').append(sidebar_html);
        }
    }

    function notsunny_right_sidebar_prepend(prepend_html) {
        $('#notsunny-right-sidebar .content_html').prepend(prepend_html);
    }

    function notsunny_center_modal(content_html) {
        var modal_html = '<div id="notsunny-modal-overlay" style="position:fixed; top:0; left:0; width:100%; height:100%; background-color:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:1000;">';
        modal_html += '<div id="notsunny-modal-content" style="background-color:#fff; padding:20px; border-radius:5px; max-width:400px; width:100%;">';
        modal_html += content_html;
        modal_html += '<button class="notsunny-button" id="notsunny-modal-close">Close</button>';
        modal_html += '</div></div>';
        $('body').append(modal_html);
    }
});
