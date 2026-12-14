function showHim(){
    // Show him and play his noise
    var jermaDiv = document.getElementById('jermaDiv')
    jermaDiv.style.display = 'block';
    document.getElementById('jermaSound').play()

    // Remove all evidence
    new Promise(resolve => setTimeout(resolve, '2000')).then(() => {
        document.getElementById('jermaSound').remove();
        document.getElementById('jermaDiv').remove();
        document.getElementById('jermaButton').remove();
    });
}