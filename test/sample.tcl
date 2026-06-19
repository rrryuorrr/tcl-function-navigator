# Sample Tcl file for Tcl Function Navigator

proc main {} {
    puts "main"
}

proc read_report {file_name} {
    puts "read $file_name"
}

proc parse_timing_path {path_id threshold} {
    puts "parse $path_id $threshold"
}

namespace eval ::report {
    proc write_summary {output_file} {
        puts "write $output_file"
    }
}

proc ::eda::run_flow {design_name} {
    puts "run $design_name"
}

proc long_proc \
    {a b c} \
    {
        puts "$a $b $c"
    }

# proc commented_out {} {}
